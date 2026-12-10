const EFFECTS = new Set(["allow", "deny"]);
const GRANT_STATES = new Set(["active", "revoked"]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validTime(value) {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

function deny(reason, details = {}) {
  return { decision: "DENY", reason, ...details };
}

/**
 * Pure policy evaluation over already-resolved trust evidence.
 * This function does not authenticate principals, verify signatures, or fetch grants.
 * Its caller must obtain principal and grant records from an authoritative trust boundary.
 */
export function evaluateCapabilityRequest(input) {
  if (!isRecord(input)) return deny("invalid_request");
  const { principal, operation, resource, mode, now, grants, trustedIssuers } = input;
  if (!isRecord(principal) || !isRecord(operation) || !isRecord(resource) || !Array.isArray(grants) || !Array.isArray(trustedIssuers) || !validTime(now)) {
    return deny("invalid_request");
  }
  if (typeof principal.principal_id !== "string" || principal.principal_id.length === 0 || principal.status !== "active" || principal.evidence_status !== "verified" || typeof principal.issuer !== "string" || !trustedIssuers.includes(principal.issuer)) {
    return deny("principal_not_verified");
  }
  if (operation.status !== "enabled" || typeof operation.operation_id !== "string" || !Array.isArray(operation.required_capabilities) || operation.required_capabilities.length === 0 || !Array.isArray(operation.allowed_modes)) {
    return deny("operation_not_enabled_or_invalid");
  }
  if (!operation.allowed_modes.includes(mode)) return deny("mode_not_allowed");
  if (typeof resource.resource_type !== "string" || typeof resource.resource_id !== "string" || !resource.resource_type || !resource.resource_id) {
    return deny("invalid_resource_scope");
  }
  if (operation.required_capabilities.some((capability) => typeof capability !== "string" || !capability)) {
    return deny("invalid_required_capability");
  }

  const activeMatches = [];
  for (const grant of grants) {
    if (!isRecord(grant) || !EFFECTS.has(grant.effect) || !GRANT_STATES.has(grant.status)) continue;
    if (grant.status !== "active") continue;
    if (grant.principal_id !== principal.principal_id || !operation.required_capabilities.includes(grant.capability_id)) continue;
    if (grant.resource_type !== resource.resource_type || grant.resource_id !== resource.resource_id || grant.mode !== mode) continue;
    if (typeof grant.issuer !== "string" || !trustedIssuers.includes(grant.issuer)) continue;
    if (!validTime(grant.valid_from) || !validTime(grant.expires_at)) continue;
    const start = Date.parse(grant.valid_from);
    const end = Date.parse(grant.expires_at);
    const instant = Date.parse(now);
    if (end <= start || instant < start || instant >= end) continue;
    activeMatches.push(grant);
  }

  const deniedCapabilities = operation.required_capabilities.filter((capability) =>
    activeMatches.some((grant) => grant.capability_id === capability && grant.effect === "deny")
  );
  if (deniedCapabilities.length > 0) return deny("explicit_deny", { denied_capabilities: deniedCapabilities });

  const missingCapabilities = operation.required_capabilities.filter((capability) =>
    !activeMatches.some((grant) => grant.capability_id === capability && grant.effect === "allow")
  );
  if (missingCapabilities.length > 0) return deny("missing_or_out_of_scope_grant", { missing_capabilities: missingCapabilities });

  return {
    decision: "ALLOW",
    reason: "all_required_capabilities_present",
    operation_id: operation.operation_id,
    principal_id: principal.principal_id,
    resource_type: resource.resource_type,
    resource_id: resource.resource_id,
    mode,
    matched_capabilities: [...operation.required_capabilities]
  };
}
