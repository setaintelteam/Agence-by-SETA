const VALID_MODES = new Set(["test", "simulation"]);

/**
 * Evaluates a request against an already verified principal and an approval
 * object produced by a trusted approval-verification boundary.
 * This function does not authenticate principals or approvals itself.
 */
export function evaluateAuthorization({ principal, approval, request, now = Date.now() } = {}) {
  const reasons = [];
  if (!principal || principal.verified !== true || typeof principal.subject !== "string" || !principal.subject) {
    reasons.push("principal_not_verified");
  }
  if (!approval || approval.verified !== true) reasons.push("approval_not_verified");
  if (!request || typeof request !== "object") reasons.push("request_required");
  if (!Number.isFinite(now)) reasons.push("invalid_evaluation_time");

  if (request && !VALID_MODES.has(request.mode)) reasons.push("execution_mode_not_allowed");
  if (principal && approval && request && approval.verified === true) {
    if (approval.principal_id !== principal.subject) reasons.push("approval_principal_mismatch");
    if (approval.task_id !== request.task_id) reasons.push("approval_task_mismatch");
    if (approval.action !== request.action) reasons.push("approval_action_mismatch");
    if (approval.resource !== request.resource) reasons.push("approval_resource_mismatch");
    if (approval.revoked === true) reasons.push("approval_revoked");
    if (!Number.isFinite(Date.parse(approval.expires_at)) || Date.parse(approval.expires_at) <= now) {
      reasons.push("approval_expired_or_invalid");
    }
    if (!Array.isArray(approval.scope) || !approval.scope.includes(request.capability)) {
      reasons.push("capability_out_of_scope");
    }
  }

  return Object.freeze({
    allowed: reasons.length === 0,
    decision: reasons.length === 0 ? "ALLOW_TEST_OR_SIMULATION" : "DENY",
    reasons: Object.freeze(reasons),
    liveExecutionEnabled: false
  });
}
