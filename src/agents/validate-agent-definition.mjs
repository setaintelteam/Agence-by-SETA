const CAPABILITY = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/;

export function validateAgentDefinition(definition) {
  const errors = [];
  if (!definition || typeof definition !== "object" || Array.isArray(definition)) {
    return { valid: false, errors: ["definition_object_required"] };
  }
  if (definition.schema_version !== "1.0.0") errors.push("unsupported_schema_version");
  if (typeof definition.agent_type_id !== "string" || !/^[a-z][a-z0-9-]*$/.test(definition.agent_type_id)) errors.push("invalid_agent_type_id");
  if (typeof definition.role_version !== "string" || !/^\d+\.\d+\.\d+$/.test(definition.role_version)) errors.push("invalid_role_version");
  if (typeof definition.role !== "string" || !definition.role.trim()) errors.push("role_required");
  if (typeof definition.purpose !== "string" || !definition.purpose.trim()) errors.push("purpose_required");
  for (const field of ["allowed_capabilities", "denied_capabilities", "tool_allow_list"]) {
    if (definition[field] === undefined && field === "tool_allow_list") continue;
    const value = definition[field];
    if (!Array.isArray(value) || value.some((item) => typeof item !== "string" || !CAPABILITY.test(item)) || new Set(value).size !== value.length) {
      errors.push("invalid_" + field);
    }
  }
  if (Array.isArray(definition.allowed_capabilities) && Array.isArray(definition.denied_capabilities)) {
    const denied = new Set(definition.denied_capabilities);
    if (definition.allowed_capabilities.some((capability) => denied.has(capability))) errors.push("capability_both_allowed_and_denied");
  }
  for (const field of ["input_schema_ref", "output_schema_ref"]) {
    if (typeof definition[field] !== "string" || !definition[field].trim()) errors.push(field + "_required");
  }
  if (!Number.isInteger(definition.max_budget_units) || definition.max_budget_units < 1) errors.push("invalid_max_budget_units");
  if (!Number.isInteger(definition.max_timeout_seconds) || definition.max_timeout_seconds < 1) errors.push("invalid_max_timeout_seconds");
  if (!["proposed", "active", "suspended", "retired"].includes(definition.status)) errors.push("invalid_status");
  if (definition.provider_adapter_id !== undefined && definition.provider_adapter_id !== null && typeof definition.provider_adapter_id !== "string") errors.push("invalid_provider_adapter_id");
  if (definition.requires_independent_verifier !== undefined && typeof definition.requires_independent_verifier !== "boolean") errors.push("invalid_verifier_requirement");
  return { valid: errors.length === 0, errors };
}
