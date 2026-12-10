const EXECUTION_CLASSES = new Set(["unknown", "simulation", "virtual", "physical"]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function uniqueStrings(value) {
  return Array.isArray(value) &&
    value.every((item) => typeof item === "string" && item.length > 0 && item !== "*") &&
    new Set(value).size === value.length;
}

function subset(child, parent) {
  const allowed = new Set(parent);
  return child.every((item) => allowed.has(item));
}

/**
 * Structural consistency check only. Parent identity, grants, signatures,
 * issuer trust, and revocation must be authenticated by a separate runtime.
 * Do not treat a valid result as authorization to execute.
 */
export function validateDelegation(delegation, parentAuthority, childRole, policy = {}) {
  const errors = [];
  const limits = {
    maxDepth: policy.maxDepth ?? 4,
    maxBudgetUnits: policy.maxBudgetUnits ?? 100,
    maxTimeoutSeconds: policy.maxTimeoutSeconds ?? 900,
    now: policy.now ?? Date.now()
  };
  if (!isRecord(delegation) || !isRecord(parentAuthority) || !isRecord(childRole)) {
    return { valid: false, errors: ["delegation_parent_and_role_objects_required"], authorization_established: false };
  }
  if (delegation.schema_version !== "1.0.0") errors.push("unsupported_delegation_schema_version");
  for (const field of ["delegation_id", "parent_agent_instance_id", "child_agent_instance_id", "parent_task_id", "child_task_id"]) {
    if (typeof delegation[field] !== "string" || !delegation[field].trim()) errors.push("missing_" + field);
  }
  if (delegation.parent_agent_instance_id !== parentAuthority.agent_instance_id) errors.push("parent_identity_reference_mismatch");
  if (delegation.child_agent_instance_id === delegation.parent_agent_instance_id) errors.push("self_delegation_forbidden");
  if (delegation.parent_task_id !== parentAuthority.task_id) errors.push("parent_task_scope_mismatch");
  if (delegation.child_task_id === delegation.parent_task_id) errors.push("self_task_delegation_forbidden");
  if (typeof delegation.depth !== "number" || !Number.isInteger(delegation.depth) || delegation.depth < 1 || delegation.depth > limits.maxDepth) errors.push("delegation_depth_out_of_policy");
  if (typeof parentAuthority.depth !== "number" || delegation.depth !== parentAuthority.depth + 1) errors.push("delegation_depth_not_parent_plus_one");

  const requested = delegation.capability_refs;
  const parentAllowed = parentAuthority.effective_capabilities;
  const roleAllowed = childRole.allowed_capabilities;
  const parentDenied = Array.isArray(parentAuthority.denied_capabilities) ? parentAuthority.denied_capabilities : [];
  const roleDenied = Array.isArray(childRole.denied_capabilities) ? childRole.denied_capabilities : [];
  for (const [name, value] of [["delegated_capabilities", requested], ["parent_capabilities", parentAllowed], ["role_capabilities", roleAllowed], ["parent_denials", parentDenied], ["role_denials", roleDenied]]) {
    if (!uniqueStrings(value)) errors.push("invalid_" + name);
  }
  if (uniqueStrings(requested) && uniqueStrings(parentAllowed) && !subset(requested, parentAllowed)) errors.push("capability_exceeds_parent");
  if (uniqueStrings(requested) && uniqueStrings(roleAllowed) && !subset(requested, roleAllowed)) errors.push("capability_exceeds_role");
  if (uniqueStrings(requested) && (requested.some((item) => parentDenied.includes(item) || roleDenied.includes(item)))) errors.push("explicitly_denied_capability_requested");

  if (!isRecord(delegation.scope) || !isRecord(parentAuthority.scope)) {
    errors.push("scope_objects_required");
  } else {
    for (const field of ["operation_ids", "resource_ids"]) {
      if (!uniqueStrings(delegation.scope[field]) || delegation.scope[field].length === 0 || !uniqueStrings(parentAuthority.scope[field]) || parentAuthority.scope[field].length === 0) {
        errors.push("invalid_scope_" + field);
      } else if (!subset(delegation.scope[field], parentAuthority.scope[field])) {
        errors.push("scope_exceeds_parent_" + field);
      }
    }
  }

  if (!EXECUTION_CLASSES.has(delegation.execution_class) || !EXECUTION_CLASSES.has(parentAuthority.execution_class)) {
    errors.push("invalid_execution_class");
  } else if (delegation.execution_class !== parentAuthority.execution_class) {
    errors.push("execution_class_escalation_or_substitution");
  }
  if (delegation.execution_class !== "simulation") errors.push("execution_class_not_enabled_for_agent_runtime");

  if (!Number.isInteger(delegation.budget_units) || delegation.budget_units < 1 ||
      !Number.isInteger(parentAuthority.remaining_budget_units) ||
      delegation.budget_units > parentAuthority.remaining_budget_units ||
      delegation.budget_units > limits.maxBudgetUnits) errors.push("delegated_budget_exceeds_parent_or_policy");

  if (!Number.isInteger(delegation.timeout_seconds) || delegation.timeout_seconds < 1 ||
      !Number.isInteger(parentAuthority.remaining_timeout_seconds) ||
      delegation.timeout_seconds > parentAuthority.remaining_timeout_seconds ||
      delegation.timeout_seconds > limits.maxTimeoutSeconds) errors.push("delegated_timeout_exceeds_parent_or_policy");

  if (typeof delegation.expires_at !== "string" || !Number.isFinite(Date.parse(delegation.expires_at)) ||
      typeof parentAuthority.expires_at !== "string" || !Number.isFinite(Date.parse(parentAuthority.expires_at))) {
    errors.push("invalid_delegation_expiry");
  } else {
    if (Date.parse(delegation.expires_at) > Date.parse(parentAuthority.expires_at)) errors.push("delegation_expiry_exceeds_parent");
    if (Date.parse(delegation.expires_at) <= limits.now || Date.parse(parentAuthority.expires_at) <= limits.now) errors.push("delegation_or_parent_expired");
  }

  if (delegation.status !== "proposed") errors.push("delegation_must_remain_proposed");
  if (delegation.dispatch_authorized !== false) errors.push("delegation_cannot_authorize_dispatch");
  return {
    valid: errors.length === 0,
    errors,
    authorization_established: false,
    result_kind: "structural_consistency_only"
  };
}
