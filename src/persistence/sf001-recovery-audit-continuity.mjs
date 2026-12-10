const FORMAT = "SF-001-RECOVERY-AUDIT-CONTINUITY-001";
const RECOVERY_FORMAT = "SF-001-RECOVERY-AUTHORITY-001";
const TRUST_FORMAT = "SF-001-TRUST-AUTHORITY-001";
const EVENT_PREFIX = "sf001-recovery-";
const PURPOSE = "sf001.checkpoint.sign";

function validHead(records, sequence, headHash) {
  if (!Number.isSafeInteger(sequence) || sequence < 0 ||
      typeof headHash !== "string" || !/^[a-f0-9]{64}$/.test(headHash)) return false;
  if (records.length !== sequence) return false;
  return sequence === 0 ? headHash === "0".repeat(64) : records[sequence - 1]?.hash === headHash;
}

function anchorShape(anchor) {
  return Boolean(anchor && typeof anchor === "object" && !Array.isArray(anchor) &&
    Object.keys(anchor).sort().join("|") ===
      ["format","version","recovery_sequence","recovery_head_hash","trust_sequence","trust_head_hash"].sort().join("|") &&
    anchor.format === FORMAT && anchor.version === 1 &&
    Number.isSafeInteger(anchor.recovery_sequence) && anchor.recovery_sequence >= 0 &&
    Number.isSafeInteger(anchor.trust_sequence) && anchor.trust_sequence >= 0 &&
    /^[a-f0-9]{64}$/.test(anchor.recovery_head_hash) &&
    /^[a-f0-9]{64}$/.test(anchor.trust_head_hash));
}

function actionExpectation(proposal) {
  if (proposal.action === "suspend_signer") {
    return { action: "signer_unauthorized", key_id: proposal.target_id, purpose: PURPOSE };
  }
  if (proposal.action === "revoke_signer") {
    return { action: "key_revoked", key_id: proposal.target_id };
  }
  return null;
}

/**
 * Read-only reconciliation of quorum decisions and Trust Authority events.
 * The optional continuity anchor is caller-administered and must be stored
 * separately from both audit logs. This module cannot prove that separation.
 */
export function createSf001RecoveryAuditContinuity({
  recoveryAuthority,
  trustAuthority,
  anchorStore,
  clock = () => new Date()
}) {
  if (!recoveryAuthority || typeof recoveryAuthority.verify !== "function" ||
      typeof recoveryAuthority.readAuditLog !== "function" ||
      !trustAuthority || typeof trustAuthority.verify !== "function" ||
      typeof trustAuthority.readAuditLog !== "function") {
    throw new TypeError("verified recovery and trust authorities are required");
  }
  if (!anchorStore || typeof anchorStore.read !== "function" ||
      typeof anchorStore.write !== "function") {
    throw new TypeError("anchorStore must implement read() and write(anchor)");
  }

  let queue = Promise.resolve();
  const serialize = fn => {
    const result = queue.then(fn);
    queue = result.catch(() => {});
    return result;
  };

  async function inspect() {
    const [recoveryStatus, trustStatus] = await Promise.all([
      recoveryAuthority.verify(), trustAuthority.verify()
    ]);
    if (recoveryStatus.status !== "valid") {
      return { status: "invalid", reason: "recovery_audit_invalid", detail: recoveryStatus.reason };
    }
    if (trustStatus.status !== "valid") {
      return { status: "invalid", reason: "trust_audit_invalid", detail: trustStatus.reason };
    }
    const [recoveryRecords, trustRecords] = await Promise.all([
      recoveryAuthority.readAuditLog(), trustAuthority.readAuditLog()
    ]);
    if (!Array.isArray(recoveryRecords) || !Array.isArray(trustRecords)) {
      return { status: "invalid", reason: "audit_log_not_array" };
    }
    const recoveryHead = recoveryRecords.at(-1)?.hash ?? "0".repeat(64);
    const trustHead = trustRecords.at(-1)?.hash ?? "0".repeat(64);
    if (!validHead(recoveryRecords, recoveryRecords.length, recoveryHead) ||
        !validHead(trustRecords, trustRecords.length, trustHead)) {
      return { status: "invalid", reason: "audit_head_inconsistent" };
    }
    const recoveryById = new Map();
    for (const record of recoveryRecords) {
      const proposalId = record?.proposal?.proposal_id;
      if (typeof proposalId !== "string" || recoveryById.has(proposalId)) {
        return { status: "invalid", reason: "recovery_proposal_identity_invalid" };
      }
      recoveryById.set(proposalId, record);
    }
    const trustByEvent = new Map();
    for (const event of trustRecords) {
      if (typeof event?.event_id !== "string" || trustByEvent.has(event.event_id)) {
        return { status: "invalid", reason: "trust_event_identity_invalid" };
      }
      trustByEvent.set(event.event_id, event);
    }

    const findings = [];
    const expectedEventIds = new Set();
    const now = clock();
    if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
      throw new TypeError("clock must return a valid Date");
    }

    for (const record of recoveryRecords) {
      const proposal = record.proposal;
      if (record.decision !== "authorized" || record.reason_code !== "quorum_met") continue;
      const eventId = EVENT_PREFIX + proposal.proposal_id;
      expectedEventIds.add(eventId);
      if (proposal.action === "replace_root_authority") {
        findings.push({
          status: "out_of_band_required",
          proposal_id: proposal.proposal_id,
          action: proposal.action,
          recovery_sequence: record.sequence
        });
        continue;
      }
      const expected = actionExpectation(proposal);
      const event = trustByEvent.get(eventId);
      if (!event) {
        const expired = now.getTime() >= Date.parse(proposal.expires_at);
        findings.push({
          status: expired ? "expired_unexecuted" : "pending",
          proposal_id: proposal.proposal_id,
          action: proposal.action,
          recovery_sequence: record.sequence
        });
        continue;
      }
      const matches = event.action === expected.action &&
        event.key_id === expected.key_id &&
        (expected.purpose === undefined || event.purpose === expected.purpose);
      findings.push({
        status: matches ? "executed" : "execution_mismatch",
        proposal_id: proposal.proposal_id,
        action: proposal.action,
        recovery_sequence: record.sequence,
        trust_sequence: event.sequence,
        trust_event_id: eventId
      });
    }

    for (const event of trustRecords) {
      if (!event.event_id.startsWith(EVENT_PREFIX)) continue;
      if (expectedEventIds.has(event.event_id)) continue;
      findings.push({
        status: "orphan_execution_event",
        trust_event_id: event.event_id,
        trust_sequence: event.sequence,
        trust_action: event.action,
        key_id: event.key_id
      });
    }
    findings.sort((a, b) =>
      (a.recovery_sequence ?? Number.MAX_SAFE_INTEGER) - (b.recovery_sequence ?? Number.MAX_SAFE_INTEGER) ||
      (a.trust_sequence ?? Number.MAX_SAFE_INTEGER) - (b.trust_sequence ?? Number.MAX_SAFE_INTEGER) ||
      String(a.proposal_id ?? a.trust_event_id).localeCompare(String(b.proposal_id ?? b.trust_event_id))
    );

    const anchor = await anchorStore.read();
    let anchorStatus = "present";
    if (anchor === null || anchor === undefined) {
      anchorStatus = "anchor_missing";
    } else if (!anchorShape(anchor)) {
      anchorStatus = "anchor_invalid";
    } else {
      const recoveryAtAnchor = recoveryRecords[anchor.recovery_sequence - 1];
      const trustAtAnchor = trustRecords[anchor.trust_sequence - 1];
      const recoveryMatches = anchor.recovery_sequence === 0
        ? anchor.recovery_head_hash === "0".repeat(64)
        : recoveryAtAnchor?.hash === anchor.recovery_head_hash;
      const trustMatches = anchor.trust_sequence === 0
        ? anchor.trust_head_hash === "0".repeat(64)
        : trustAtAnchor?.hash === anchor.trust_head_hash;
      if (anchor.recovery_sequence > recoveryRecords.length ||
          anchor.trust_sequence > trustRecords.length ||
          !recoveryMatches || !trustMatches) {
        anchorStatus = "anchor_rollback_or_divergence";
      }
    }

    const counts = {};
    for (const finding of findings) counts[finding.status] = (counts[finding.status] ?? 0) + 1;
    return {
      status: anchorStatus === "present" && findings.every(item => item.status === "executed")
        ? "valid" : anchorStatus === "present" ? "review_required" : anchorStatus,
      anchor_status: anchorStatus,
      recovery: { sequence: recoveryRecords.length, head_hash: recoveryHead },
      trust: { sequence: trustRecords.length, head_hash: trustHead },
      finding_counts: counts,
      findings
    };
  }

  function currentAnchor(report) {
    return {
      format: FORMAT,
      version: 1,
      recovery_sequence: report.recovery.sequence,
      recovery_head_hash: report.recovery.head_hash,
      trust_sequence: report.trust.sequence,
      trust_head_hash: report.trust.head_hash
    };
  }

  return Object.freeze({
    audit() {
      return serialize(inspect);
    },
    recordAnchor() {
      return serialize(async () => {
        const report = await inspect();
        if (report.status === "invalid" || report.anchor_status === "anchor_invalid" ||
            report.anchor_status === "anchor_rollback_or_divergence") {
          return { status: "anchor_write_refused", reason: report.reason ?? report.anchor_status };
        }
        const next = currentAnchor(report);
        const previous = await anchorStore.read();
        if (previous !== null && previous !== undefined) {
          if (!anchorShape(previous)) return { status: "anchor_write_refused", reason: "anchor_invalid" };
          if (next.recovery_sequence < previous.recovery_sequence ||
              next.trust_sequence < previous.trust_sequence) {
            return { status: "anchor_write_refused", reason: "anchor_backwards" };
          }
          if ((next.recovery_sequence === previous.recovery_sequence &&
               next.recovery_head_hash !== previous.recovery_head_hash) ||
              (next.trust_sequence === previous.trust_sequence &&
               next.trust_head_hash !== previous.trust_head_hash)) {
            return { status: "anchor_write_refused", reason: "anchor_conflict" };
          }
        }
        await anchorStore.write(structuredClone(next));
        return { status: "anchored", anchor: next };
      });
    }
  });
}

export const SF001_RECOVERY_AUDIT_CONTINUITY_FORMAT = FORMAT;
