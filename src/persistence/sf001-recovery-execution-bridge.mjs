import { SF001_CHECKPOINT_SIGNING_PURPOSE } from "./sf001-trust-authority.mjs";

const FORMAT = "SF-001-RECOVERY-EXECUTION-BRIDGE-001";
const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{2,127}$/;

function validDecisionRecord(record) {
  return record && typeof record === "object" &&
    record.format === "SF-001-RECOVERY-AUTHORITY-001" &&
    record.decision === "authorized" &&
    record.reason_code === "quorum_met" &&
    record.proposal && ID.test(record.proposal.proposal_id) &&
    typeof record.proposal.target_id === "string" &&
    ["suspend_signer", "revoke_signer", "replace_root_authority"].includes(record.proposal.action);
}

/**
 * Executes only quorum-approved signer recovery decisions after a separate
 * operator callback explicitly returns true. Root replacement is intentionally
 * not executable here. Trust Authority's signed event log is the execution
 * record and deterministic event IDs support safe retry reconciliation.
 */
export function createSf001RecoveryExecutionBridge({
  recoveryAuthority,
  trustAuthority,
  authorizeOperator,
  clock = () => new Date()
}) {
  if (!recoveryAuthority || typeof recoveryAuthority.verify !== "function" ||
      typeof recoveryAuthority.readAuditLog !== "function") {
    throw new TypeError("recoveryAuthority must implement verify() and readAuditLog()");
  }
  if (!trustAuthority || typeof trustAuthority.verify !== "function" ||
      typeof trustAuthority.readAuditLog !== "function" ||
      typeof trustAuthority.unauthorizeSigner !== "function" ||
      typeof trustAuthority.revokeKey !== "function") {
    throw new TypeError("trustAuthority does not implement the required verified audit and signer lifecycle contract");
  }
  if (typeof authorizeOperator !== "function") {
    throw new TypeError("authorizeOperator({ proposal, decisionRecord, operation }) is required");
  }

  let queue = Promise.resolve();
  const serialize = fn => {
    const result = queue.then(fn);
    queue = result.catch(() => {});
    return result;
  };

  return Object.freeze({
    execute({ proposalId }) {
      if (typeof proposalId !== "string" || !ID.test(proposalId)) {
        throw new TypeError("proposalId must be a valid recovery proposal identifier");
      }
      return serialize(async () => {
        const recoveryStatus = await recoveryAuthority.verify();
        if (recoveryStatus.status !== "valid") {
          return { status: "recovery_audit_invalid", reason: recoveryStatus.reason };
        }
        const recoveryRecords = await recoveryAuthority.readAuditLog();
        const decisionRecord = recoveryRecords.find(record =>
          record?.proposal?.proposal_id === proposalId
        );
        if (!decisionRecord) return { status: "proposal_not_found", proposal_id: proposalId };
        if (!validDecisionRecord(decisionRecord)) {
          return { status: "not_authorized", proposal_id: proposalId };
        }

        const now = clock();
        if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
          throw new TypeError("clock must return a valid Date");
        }
        const proposal = decisionRecord.proposal;
        if (now.getTime() < Date.parse(proposal.issued_at) ||
            now.getTime() >= Date.parse(proposal.expires_at)) {
          return { status: "proposal_outside_validity_window", proposal_id: proposalId };
        }

        // Root-anchor replacement needs a separately pinned out-of-band process.
        if (proposal.action === "replace_root_authority") {
          return { status: "out_of_band_required", proposal_id: proposalId, action: proposal.action };
        }

        const trustStatus = await trustAuthority.verify();
        if (trustStatus.status !== "valid") {
          return { status: "trust_audit_invalid", reason: trustStatus.reason };
        }
        const eventId = "sf001-recovery-" + proposalId;
        const existing = (await trustAuthority.readAuditLog()).find(record => record.event_id === eventId);
        const expectedAction = proposal.action === "suspend_signer" ? "signer_unauthorized" : "key_revoked";
        const expectedPurpose = proposal.action === "suspend_signer" ? SF001_CHECKPOINT_SIGNING_PURPOSE : undefined;
        if (existing) {
          const matches = existing.action === expectedAction &&
            existing.key_id === proposal.target_id &&
            (expectedPurpose === undefined || existing.purpose === expectedPurpose);
          return matches
            ? { status: "already_applied", proposal_id: proposalId, trust_event_id: eventId }
            : { status: "execution_conflict", proposal_id: proposalId, trust_event_id: eventId };
        }

        const operation = proposal.action === "suspend_signer"
          ? {
              action: "signer_unauthorized",
              key_id: proposal.target_id,
              purpose: SF001_CHECKPOINT_SIGNING_PURPOSE,
              scope: "checkpoint-signing only"
            }
          : {
              action: "key_revoked",
              key_id: proposal.target_id,
              scope: "all trust-authority verification and signing uses"
            };
        const approved = await authorizeOperator({
          format: FORMAT,
          proposal: structuredClone(proposal),
          decisionRecord: structuredClone(decisionRecord),
          operation: structuredClone(operation)
        });
        if (approved !== true) {
          return { status: "operator_denied", proposal_id: proposalId };
        }

        const reason = "Recovery proposal " + proposalId + ": " + proposal.reason;
        if (proposal.action === "suspend_signer") {
          await trustAuthority.unauthorizeSigner({
            eventId,
            keyId: proposal.target_id,
            purpose: SF001_CHECKPOINT_SIGNING_PURPOSE
          });
        } else {
          await trustAuthority.revokeKey({
            eventId,
            keyId: proposal.target_id,
            reason
          });
        }

        const after = await trustAuthority.verify();
        if (after.status !== "valid") {
          return { status: "post_execution_audit_invalid", reason: after.reason };
        }
        const committed = (await trustAuthority.readAuditLog()).find(record => record.event_id === eventId);
        if (!committed || committed.action !== expectedAction || committed.key_id !== proposal.target_id) {
          return { status: "execution_commit_unconfirmed", proposal_id: proposalId };
        }
        return {
          status: "applied",
          proposal_id: proposalId,
          trust_event_id: eventId,
          trust_action: expectedAction,
          key_id: proposal.target_id
        };
      });
    }
  });
}

export const SF001_RECOVERY_EXECUTION_BRIDGE_FORMAT = FORMAT;
