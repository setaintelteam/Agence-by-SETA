const MODES = new Set(["simulation", "test", "read_only", "propose"]);
const CAPABILITIES = new Set(["read", "propose", "write_branch"]);
const SWARMS = new Set(["governance", "engineering", "validation", "systems"]);

export function validateAgentTask(task) {
  const errors = [];
  if (!task || typeof task !== "object" || Array.isArray(task)) {
    return { valid: false, errors: ["task_not_object"] };
  }
  for (const key of ["contract_version", "task_id", "correlation_id", "agent_role", "swarm_id", "objective", "execution_mode", "idempotency_key"]) {
    if (typeof task[key] !== "string" || task[key].trim() === "") errors.push(`missing_or_invalid_${key}`);
  }
  if (task.contract_version !== "1.0.0") errors.push("unsupported_contract_version");
  if (!SWARMS.has(task.swarm_id)) errors.push("unknown_swarm");
  if (!MODES.has(task.execution_mode)) errors.push("execution_mode_denied");
  if (!Array.isArray(task.acceptance_criteria) || task.acceptance_criteria.length === 0) errors.push("acceptance_criteria_required");
  if (!Array.isArray(task.requested_capabilities) || task.requested_capabilities.some((cap) => !CAPABILITIES.has(cap))) errors.push("capability_not_allowlisted");
  if (!task.budget || !Number.isInteger(task.budget.max_model_calls) || task.budget.max_model_calls < 0 ||
      !Number.isInteger(task.budget.max_tool_calls) || task.budget.max_tool_calls < 0 ||
      !Number.isInteger(task.budget.max_tokens) || task.budget.max_tokens < 1) errors.push("invalid_budget");
  if (!Number.isInteger(task.delegation_depth) || task.delegation_depth < 0 || task.delegation_depth > 2) errors.push("delegation_depth_exceeded");
  if (!Number.isInteger(task.delegation_limit) || task.delegation_limit < 0 || task.delegation_limit > 3) errors.push("delegation_limit_exceeded");
  if (task.delegation_depth === 2 && task.delegation_limit !== 0) errors.push("leaf_agent_cannot_delegate");
  if (task.evidence_required !== true) errors.push("evidence_required");
  if (typeof task.idempotency_key !== "string" || task.idempotency_key.length > 160) errors.push("invalid_idempotency_key");
  return { valid: errors.length === 0, errors };
}

export function evaluateDelegation(parent, child) {
  const parentCheck = validateAgentTask(parent);
  const childCheck = validateAgentTask(child);
  if (!parentCheck.valid) return { allowed: false, reason: "parent_task_invalid", errors: parentCheck.errors };
  if (!childCheck.valid) return { allowed: false, reason: "child_task_invalid", errors: childCheck.errors };
  if (parent.delegation_depth >= 2 || parent.delegation_limit === 0) return { allowed: false, reason: "delegation_depth_or_limit_reached" };
  if (child.parent_task_id !== parent.task_id) return { allowed: false, reason: "parent_reference_mismatch" };
  if (child.delegation_depth !== parent.delegation_depth + 1) return { allowed: false, reason: "delegation_depth_mismatch" };
  if (child.delegation_limit > 3) return { allowed: false, reason: "child_fanout_exceeded" };
  const inherited = new Set(parent.requested_capabilities);
  if (child.requested_capabilities.some((cap) => !inherited.has(cap))) return { allowed: false, reason: "capability_escalation" };
  for (const key of ["max_model_calls", "max_tool_calls", "max_tokens"]) {
    if (child.budget[key] > parent.budget[key]) return { allowed: false, reason: "budget_escalation", field: key };
  }
  if (child.execution_mode !== parent.execution_mode) return { allowed: false, reason: "execution_mode_mismatch" };
  return { allowed: true, reason: "delegation_within_parent_scope" };
}

export function reconcileSwarmResults(results, checkerRole) {
  if (!Array.isArray(results) || results.length === 0) {
    return { status: "blocked", accepted: [], disputed: [], incomplete: [], reason: "no_results" };
  }
  const incomplete = results.filter((item) => !item || !["completed", "partial", "blocked", "refused", "failed"].includes(item.status));
  const disputed = results.filter((item) => item?.status === "partial" || item?.status === "failed");
  const accepted = results.filter((item) => item?.status === "completed" && item?.evidence_valid === true &&
    typeof item?.checker_role === "string" && item.checker_role === checkerRole &&
    item.checker_role !== item.agent_role);
  const blocked = results.some((item) => item?.status === "blocked" || item?.status === "refused");
  const status = incomplete.length || blocked ? "blocked" : disputed.length ? "partial" :
    accepted.length === results.length ? "completed" : "partial";
  return {
    status,
    accepted: accepted.map((item) => item.task_id),
    disputed: disputed.map((item) => item?.task_id ?? null),
    incomplete: incomplete.length,
    reason: status === "completed" ? "all_results_independently_checked" : "review_required"
  };
}
