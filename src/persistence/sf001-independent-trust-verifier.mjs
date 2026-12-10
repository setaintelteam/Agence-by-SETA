import { createHash, createPublicKey, verify as cryptoVerify } from "node:crypto";
import { verifySf001TrustRootPin } from "./sf001-trust-root-pin.mjs";

const FORMAT = "SF-001-TRUST-AUTHORITY-001";
const REPORT_FORMAT = "SF-001-INDEPENDENT-TRUST-REPORT-001";
const ZERO_HASH = "0".repeat(64);
const HASH = /^[a-f0-9]{64}$/;
const KEY_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{2,127}$/;
const PURPOSE = /^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/;
const ACTIONS = new Set(["key_registered","signer_authorized","signer_unauthorized","key_retired","key_revoked"]);

function canonical(value) {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object") return "{" + Object.keys(value).sort().map(k => JSON.stringify(k) + ":" + canonical(value[k])).join(",") + "}";
  return JSON.stringify(value);
}
function sha(value) {
  return createHash("sha256").update(canonical(value), "utf8").digest("hex");
}
function bodyOf(record) {
  const { format, version, sequence, event_id, recorded_at, action, key_id,
    purpose, public_key_spki, reason, authority_key_id, previous_hash } = record;
  const body = { format, version, sequence, event_id, recorded_at, action, key_id, authority_key_id, previous_hash };
  if (purpose !== undefined) body.purpose = purpose;
  if (public_key_spki !== undefined) body.public_key_spki = public_key_spki;
  if (reason !== undefined) body.reason = reason;
  return body;
}
function hashBody(record) {
  return { ...bodyOf(record), authority_signature: record.authority_signature };
}
function exact(record, fields) {
  const actual = Object.keys(record).sort(), expected = [...fields].sort();
  return actual.length === expected.length && actual.every((key, i) => key === expected[i]);
}
function validateRecord(record, sequence, previousHash, authorityKeyId, rootPublicKey) {
  const base = ["format","version","sequence","event_id","recorded_at","action","key_id","authority_key_id","previous_hash","authority_signature","hash"];
  if (!record || typeof record !== "object" || Array.isArray(record) ||
      record.format !== FORMAT || record.version !== 1 || record.sequence !== sequence ||
      !Number.isSafeInteger(record.sequence) || typeof record.event_id !== "string" || !record.event_id.trim() ||
      typeof record.recorded_at !== "string" || Number.isNaN(Date.parse(record.recorded_at)) ||
      !ACTIONS.has(record.action) || typeof record.key_id !== "string" || !KEY_ID.test(record.key_id) ||
      record.authority_key_id !== authorityKeyId || record.previous_hash !== previousHash ||
      typeof record.authority_signature !== "string" || typeof record.hash !== "string" || !HASH.test(record.hash)) {
    throw new Error("invalid trust authority record at sequence " + sequence);
  }
  if (record.action === "key_registered") {
    if (!exact(record, [...base,"public_key_spki"]) || typeof record.public_key_spki !== "string") throw new Error("invalid key registration shape");
    if (createPublicKey(record.public_key_spki).asymmetricKeyType !== "ed25519") throw new Error("registered key is not Ed25519");
  } else if (record.action === "signer_authorized" || record.action === "signer_unauthorized") {
    if (!exact(record, [...base,"purpose"]) || typeof record.purpose !== "string" || !PURPOSE.test(record.purpose)) throw new Error("invalid signer authorization shape");
  } else if (record.action === "key_retired" || record.action === "key_revoked") {
    if (!exact(record, [...base,"reason"]) || typeof record.reason !== "string" || !record.reason.trim()) throw new Error("invalid key lifecycle shape");
  } else if (!exact(record, base)) throw new Error("unexpected trust authority fields");
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(record.authority_signature) ||
      Buffer.from(record.authority_signature, "base64").toString("base64") !== record.authority_signature) {
    throw new Error("invalid authority signature encoding");
  }
  if (sha(hashBody(record)) !== record.hash) throw new Error("trust authority hash mismatch at sequence " + sequence);
  if (!cryptoVerify(null, Buffer.from(canonical(bodyOf(record)), "utf8"), rootPublicKey, Buffer.from(record.authority_signature, "base64"))) {
    throw new Error("root signature verification failed at sequence " + sequence);
  }
}
function apply(state, record) {
  const current = state.keys.get(record.key_id);
  if (record.action === "key_registered") {
    if (current) throw new Error("duplicate key registration: " + record.key_id);
    state.keys.set(record.key_id, { public_key_spki: record.public_key_spki, status: "active", purposes: new Set() });
    return;
  }
  if (!current) throw new Error("event references unknown key: " + record.key_id);
  if (record.action === "signer_authorized") {
    if (current.status !== "active") throw new Error("authorization granted to non-active key");
    current.purposes.add(record.purpose);
  } else if (record.action === "signer_unauthorized") {
    current.purposes.delete(record.purpose);
  } else if (record.action === "key_retired") {
    if (current.status !== "active") throw new Error("only active keys may be retired");
    current.status = "retired"; current.purposes.clear();
  } else if (record.action === "key_revoked") {
    if (current.status === "revoked") throw new Error("key already revoked");
    current.status = "revoked"; current.purposes.clear();
  }
}

/**
 * Stateless independent verifier. Caller supplies an externally pinned root
 * descriptor, separately obtained expected fingerprint, complete registry
 * export, and optional independently retained checkpoint.
 */
export function verifySf001TrustHistory({ pin, expectedFingerprint, records, checkpoint = null }) {
  const pinResult = verifySf001TrustRootPin({ pin, expectedFingerprint });
  if (pinResult.status !== "valid") return { status: "untrusted_root", root_status: pinResult.status };
  if (!Array.isArray(records)) return { status: "invalid", reason: "records_must_be_array" };
  const root = createPublicKey(pin.public_key_spki);
  const state = { keys: new Map(), eventIds: new Set() };
  let previousHash = ZERO_HASH;
  try {
    for (let i = 0; i < records.length; i += 1) {
      const record = records[i];
      validateRecord(record, i + 1, previousHash, pin.authority_key_id, root);
      if (state.eventIds.has(record.event_id)) throw new Error("duplicate trust authority event_id");
      apply(state, record);
      state.eventIds.add(record.event_id);
      previousHash = record.hash;
    }
  } catch (error) {
    return { status: "invalid", reason: error.message, verified_records: state.eventIds.size };
  }
  let checkpointStatus = "not_supplied";
  if (checkpoint !== null) {
    const fields = ["format","version","sequence","head_hash"];
    if (!checkpoint || typeof checkpoint !== "object" || Array.isArray(checkpoint) ||
        !exact(checkpoint, fields) || checkpoint.format !== "SF-001-TRUST-HISTORY-CHECKPOINT-001" ||
        checkpoint.version !== 1 || !Number.isSafeInteger(checkpoint.sequence) || checkpoint.sequence < 0 ||
        typeof checkpoint.head_hash !== "string" || !HASH.test(checkpoint.head_hash)) {
      checkpointStatus = "invalid";
    } else if (checkpoint.sequence > records.length) {
      checkpointStatus = "rollback_or_truncation";
    } else {
      const pinnedHead = checkpoint.sequence === 0 ? ZERO_HASH : records[checkpoint.sequence - 1]?.hash;
      checkpointStatus = pinnedHead === checkpoint.head_hash ? "consistent" : "rollback_or_divergence";
    }
  }
  const keys = [...state.keys.entries()].sort(([a],[b]) => a.localeCompare(b)).map(([key_id, value]) => ({
    key_id, status: value.status, authorized_purposes: [...value.purposes].sort(),
    public_key_sha256: createHash("sha256").update(createPublicKey(value.public_key_spki).export({type:"spki",format:"der"})).digest("hex")
  }));
  const status = checkpointStatus === "invalid" || checkpointStatus === "rollback_or_truncation" ||
    checkpointStatus === "rollback_or_divergence" ? "review_required" : "valid";
  return {
    status,
    format: REPORT_FORMAT,
    version: 1,
    root: { authority_key_id: pin.authority_key_id, fingerprint: pinResult.fingerprint, status: "pinned_by_external_fingerprint" },
    registry: { format: FORMAT, record_count: records.length, head_hash: previousHash },
    checkpoint_status: checkpointStatus,
    signer_count: keys.length,
    signers: keys,
    limitations: [
      "A valid signature chain proves consistency with the pinned root, not truthfulness of the root authority's decisions.",
      "A checkpoint is useful only when retained separately and obtained through an independently trusted process.",
      "Registry event timestamps are not trusted timestamps.",
      "This report does not prove that the supplied registry export is the latest available export."
    ]
  };
}

export function createSf001TrustHistoryCheckpoint(records) {
  if (!Array.isArray(records)) throw new TypeError("records must be an array");
  const head = records.length ? records[records.length - 1]?.hash : ZERO_HASH;
  if (typeof head !== "string" || !HASH.test(head)) throw new TypeError("records must end in a hash-bearing event");
  return Object.freeze({
    format: "SF-001-TRUST-HISTORY-CHECKPOINT-001",
    version: 1,
    sequence: records.length,
    head_hash: head
  });
}

export const SF001_INDEPENDENT_TRUST_REPORT_FORMAT = REPORT_FORMAT;
