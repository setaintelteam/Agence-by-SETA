import { createHash, sign as cryptoSign, verify as cryptoVerify, createPublicKey } from "node:crypto";

const FORMAT = "SF-001-RECOVERY-AUTHORITY-001";
const ZERO_HASH = "0".repeat(64);
const HASH = /^[a-f0-9]{64}$/;
const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{2,127}$/;
const ACTIONS = new Set(["suspend_signer", "revoke_signer", "replace_root_authority"]);

function canonical(value) {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map(k => JSON.stringify(k) + ":" + canonical(value[k])).join(",") + "}";
  }
  return JSON.stringify(value);
}
function digest(value) {
  return createHash("sha256").update(canonical(value), "utf8").digest("hex");
}
function proposalBody(proposal) {
  const expected = ["proposal_id", "action", "target_id", "reason", "issued_at", "expires_at"].sort();
  if (!proposal || typeof proposal !== "object" || Array.isArray(proposal) ||
      Object.keys(proposal).sort().join("|") !== expected.join("|") ||
      !ID.test(proposal.proposal_id) || !ACTIONS.has(proposal.action) ||
      !ID.test(proposal.target_id) || typeof proposal.reason !== "string" ||
      proposal.reason.trim() === "" || typeof proposal.issued_at !== "string" ||
      typeof proposal.expires_at !== "string" ||
      Number.isNaN(Date.parse(proposal.issued_at)) || Number.isNaN(Date.parse(proposal.expires_at)) ||
      Date.parse(proposal.expires_at) <= Date.parse(proposal.issued_at)) {
    throw new TypeError("invalid recovery proposal");
  }
  return {
    format: FORMAT,
    domain: "SETA-SF001-RECOVERY-APPROVAL-V1",
    proposal: {
      proposal_id: proposal.proposal_id,
      action: proposal.action,
      target_id: proposal.target_id,
      reason: proposal.reason,
      issued_at: proposal.issued_at,
      expires_at: proposal.expires_at
    }
  };
}
function approvalMessage(proposal) {
  return Buffer.from(canonical(proposalBody(proposal)), "utf8");
}
function validBase64(value) {
  return typeof value === "string" &&
    /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value) &&
    Buffer.from(value, "base64").toString("base64") === value;
}

/** Create an approval using an approver's separately held Ed25519 private key. */
export function signSf001RecoveryApproval({ proposal, approverId, privateKey }) {
  proposalBody(proposal);
  if (!ID.test(approverId) || !privateKey) throw new TypeError("valid approverId and privateKey are required");
  return Object.freeze({
    approver_id: approverId,
    signature: cryptoSign(null, approvalMessage(proposal), privateKey).toString("base64")
  });
}

/**
 * Application-layer quorum policy. This is not threshold cryptography: each
 * approver signs independently. It authorizes a recovery proposal only; it
 * never mutates the trust registry or rotates a root key by itself.
 */
export function createSf001RecoveryAuthority({ store, approvers, threshold, clock = () => new Date() }) {
  if (!store || typeof store.readRecords !== "function" || typeof store.appendRecord !== "function") {
    throw new TypeError("store must implement readRecords() and atomic appendRecord(record)");
  }
  if (!Array.isArray(approvers) || approvers.length < 2) throw new TypeError("at least two recovery approvers are required");
  if (!Number.isSafeInteger(threshold) || threshold < 2 || threshold > approvers.length) {
    throw new TypeError("threshold must be an integer from 2 through the approver count");
  }
  const keys = new Map();
  for (const item of approvers) {
    if (!item || !ID.test(item.approverId) || keys.has(item.approverId) || !item.publicKey) {
      throw new TypeError("recovery approver IDs must be unique and public keys supplied");
    }
    const key = createPublicKey(item.publicKey);
    if (key.asymmetricKeyType !== "ed25519") throw new TypeError("recovery approver keys must be Ed25519");
    keys.set(item.approverId, key);
  }
  let queue = Promise.resolve();
  const serialize = fn => {
    const result = queue.then(fn);
    queue = result.catch(() => {});
    return result;
  };

  function verifyApproval(proposal, approval) {
    if (!approval || typeof approval !== "object" ||
        Object.keys(approval).sort().join("|") !== "approver_id|signature" ||
        !keys.has(approval.approver_id) || !validBase64(approval.signature)) return false;
    return cryptoVerify(null, approvalMessage(proposal), keys.get(approval.approver_id),
      Buffer.from(approval.signature, "base64"));
  }
  function verifyRecord(record, sequence, previousHash) {
    if (!record || typeof record !== "object" || Array.isArray(record) ||
        Object.keys(record).sort().join("|") !==
          ["format","sequence","proposal","approvals","threshold","decision","reason_code","previous_hash","hash"].sort().join("|") ||
        record.format !== FORMAT || record.sequence !== sequence ||
        record.previous_hash !== previousHash || !HASH.test(record.hash) ||
        !Array.isArray(record.approvals) || record.threshold !== threshold ||
        !["authorized","denied"].includes(record.decision) ||
        !["quorum_met","quorum_not_met","proposal_expired","proposal_not_yet_valid"].includes(record.reason_code)) {
      throw new Error("invalid recovery audit record at sequence " + sequence);
    }
    proposalBody(record.proposal);
    const ids = new Set();
    for (const approval of record.approvals) {
      if (ids.has(approval.approver_id) || !verifyApproval(record.proposal, approval)) {
        throw new Error("invalid or duplicate recovery approval at sequence " + sequence);
      }
      ids.add(approval.approver_id);
    }
    const { hash, ...body } = record;
    if (digest(body) !== hash) throw new Error("recovery audit hash mismatch at sequence " + sequence);
    if (record.reason_code === "quorum_met" && record.approvals.length < threshold) {
      throw new Error("recovery quorum evidence is insufficient");
    }
    if (record.reason_code === "quorum_not_met" && record.approvals.length >= threshold) {
      throw new Error("recovery quorum reason conflicts with approval evidence");
    }
    const expected = record.reason_code === "quorum_met" ? "authorized" : "denied";
    if (record.decision !== expected) throw new Error("recovery decision does not match quorum evidence");
  }

  async function readVerified() {
    const records = await store.readRecords();
    if (!Array.isArray(records)) throw new Error("recovery store must return an array");
    const proposals = new Set();
    let previousHash = ZERO_HASH;
    records.forEach((record, i) => {
      verifyRecord(record, i + 1, previousHash);
      if (proposals.has(record.proposal.proposal_id)) throw new Error("duplicate recovery proposal ID");
      proposals.add(record.proposal.proposal_id);
      previousHash = record.hash;
    });
    return { records, proposals, headHash: previousHash };
  }

  return Object.freeze({
    evaluate({ proposal, approvals }) {
      return serialize(async () => {
        const body = proposalBody(proposal);
        if (!Array.isArray(approvals)) throw new TypeError("approvals must be an array");
        const state = await readVerified();
        if (state.proposals.has(proposal.proposal_id)) throw new Error("recovery proposal has already been evaluated");
        const seen = new Set();
        const accepted = [];
        for (const approval of approvals) {
          if (!approval || seen.has(approval.approver_id)) throw new Error("duplicate recovery approver");
          seen.add(approval.approver_id);
          if (!verifyApproval(proposal, approval)) throw new Error("invalid recovery approval");
          accepted.push({ approver_id: approval.approver_id, signature: approval.signature });
        }
        const now = clock();
        if (!(now instanceof Date) || Number.isNaN(now.getTime())) throw new TypeError("clock must return a valid Date");
        const issuedAt = Date.parse(proposal.issued_at);
        const expiresAt = Date.parse(proposal.expires_at);
        const reasonCode = now.getTime() < issuedAt ? "proposal_not_yet_valid" :
          now.getTime() >= expiresAt ? "proposal_expired" :
          accepted.length >= threshold ? "quorum_met" : "quorum_not_met";
        const decision = reasonCode === "quorum_met" ? "authorized" : "denied";
        const recordBody = {
          format: FORMAT,
          sequence: state.records.length + 1,
          proposal: body.proposal,
          approvals: accepted,
          threshold,
          decision,
          reason_code: reasonCode,
          previous_hash: state.headHash
        };
        const record = { ...recordBody, hash: digest(recordBody) };
        await store.appendRecord(structuredClone(record));
        return { decision, reason_code: reasonCode, approval_count: accepted.length, threshold, record: structuredClone(record) };
      });
    },
    async verify() {
      try {
        const state = await readVerified();
        return { status: "valid", record_count: state.records.length, head_hash: state.headHash };
      } catch (error) {
        return { status: "invalid", reason: error.message };
      }
    },
    async readAuditLog() {
      return structuredClone((await readVerified()).records);
    }
  });
}

export const SF001_RECOVERY_AUTHORITY_FORMAT = FORMAT;
