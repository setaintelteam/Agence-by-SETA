import { validateAgentTask } from "./policy.mjs";

const SAFE_MODES = new Set(["simulation", "test", "read_only", "propose"]);
const SAFE_CAPABILITIES = new Set(["read", "propose"]);
function invalid(reason) { return { accepted: false, reason, dispatch_authorized: false }; }

/** Qualifies an operator-signed recovery decision and records a plan; never dispatches work. */
export async function authorizeRecovery({ ledger, approval, task, verifyApproval }) {
  if (!ledger || typeof ledger.verify !== "function" || typeof ledger.recoveryReport !== "function" ||
      typeof ledger.append !== "function" || typeof ledger.claim !== "function") throw new TypeError("recovery_ledger_contract_required");
  if (typeof verifyApproval !== "function") throw new TypeError("trusted_approval_verifier_required");
  if (!approval || typeof approval !== "object" || Array.isArray(approval)) return invalid("approval_required");
  for (const key of ["approval_id", "operator_id", "task_id", "expected_head_hash", "reason"]) {
    if (typeof approval[key] !== "string" || !approval[key].trim()) return invalid("approval_" + key + "_required");
  }
  if (!["resume", "abandon"].includes(approval.decision)) return invalid("approval_decision_invalid");
  if (approval.task_id !== task?.task_id) return invalid("approval_task_mismatch");
  if (typeof approval.issued_at !== "string" || Number.isNaN(Date.parse(approval.issued_at))) return invalid("approval_issued_at_invalid");
  if (typeof approval.expires_at !== "string" || Number.isNaN(Date.parse(approval.expires_at))) return invalid("approval_expires_at_invalid");
  const now = Date.now();
  if (Date.parse(approval.issued_at) > now || Date.parse(approval.expires_at) <= now) return invalid("approval_expired_or_not_yet_valid");
  const integrity = await ledger.verify();
  if (integrity.valid !== true) return invalid("ledger_integrity_not_verified");
  if (integrity.head_hash !== approval.expected_head_hash) return invalid("ledger_head_changed_since_review");
  const recovery = await ledger.recoveryReport();
  if (!recovery.interrupted.some((item) => item.task_id === approval.task_id)) return invalid("task_not_in_interrupted_state");
  let trusted = false;
  try { trusted = await verifyApproval({ approval, ledger_head_hash: integrity.head_hash }) === true; } catch { trusted = false; }
  if (!trusted) return invalid("operator_approval_not_authenticated");
  if (approval.decision === "resume") {
    const validation = validateAgentTask(task);
    if (!validation.valid) return invalid("recovery_task_invalid");
    if (!SAFE_MODES.has(task.execution_mode) || task.requested_capabilities.some((cap) => !SAFE_CAPABILITIES.has(cap))) {
      return invalid("recovery_task_exceeds_safe_execution_scope");
    }
  }
  const recoveryKey = "recovery:" + approval.approval_id;
  const claim = await ledger.claim(recoveryKey, task.task_id);
  if (!claim.accepted) return invalid(claim.reason || "recovery_approval_already_used");
  if (approval.decision === "abandon") {
    await ledger.append({ type:"recovery.abandoned", approval_id:approval.approval_id, operator_id:approval.operator_id,
      task_id:approval.task_id, reviewed_head_hash:integrity.head_hash, reason:approval.reason });
    return { accepted:true, decision:"abandon", task_id:approval.task_id, dispatch_authorized:false };
  }
  const plan = { type:"recovery.approved", approval_id:approval.approval_id, operator_id:approval.operator_id,
    task_id:task.task_id, original_idempotency_key:task.idempotency_key, recovery_idempotency_key:recoveryKey,
    reviewed_head_hash:integrity.head_hash, execution_mode:task.execution_mode,
    requested_capabilities:[...task.requested_capabilities], dispatch_authorized:false };
  await ledger.append(plan);
  return { accepted:true, decision:"resume_reviewed", plan, dispatch_authorized:false };
}
