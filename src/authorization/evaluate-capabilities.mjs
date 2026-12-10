const EFFECTS = new Set(["allow", "deny"]);
const GRANT_STATES = new Set(["active", "revoked"]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validTime(value) {
  if (typeof value !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|([+-])(\d{2}):(\d{2}))$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const offsetHour = match[9] === undefined ? 0 : Number(match[9]);
  const offsetMinute = match[10] === undefined ? 0 : Number(match[10]);
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const monthDays = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  const calendarValid =
    month >= 1 && month <= 12 &&
    day >= 1 && day <= (monthDays[month - 1] ?? 0) &&
    hour <= 23 && minute <= 59 && second <= 59 &&
    offsetHour <= 23 && offsetMinute <= 59;

  return calendarValid && Number.isFinite(Date.parse(value));
}

function deny(reason, details = {}) {
  return { decision: "DENY", reason, ...details };
}

/**
 * Pure policy evaluation over already-resolved trust evidence.
 * This function does not authenticate principals, verify signatures, or fetch grants.
 * Its caller must obtain principal and grant records from an authoritative trust boundary.
 * An ALLOW result is a policy decision only; it does not authorize execution by itself.
 */
export function evaluateCapabilityRequest(input) {
  if (!isRecord(input)) return deny("invalid_request");
  const { principal, operation, resource, mode, now, grants, trustedIssuers } = input;

  if (!isRecord(principal) || !isRecord(operation) || !isRecord(resource) ||
      !Array.isArray(grants) || !Array.isArray(trustedIssuers) || !validTime(now) ||
      !["simulation", "test", "live"].includes(mode) ||
      trustedIssuers.length === 0 ||
      !trustedIssuers.every((issuer) => typeof issuer === "string" && issuer.trim().length > 0)) {
    return deny("invalid_request");
  }

  if (mode === "live") return deny("live_mode_blocked");

  if (typeof principal.principal_id !== "string" || principal.principal_id.trim().length === 0 ||
      principal.status !== "active" || principal.evidence_status !== "verified" ||
      typeof principal.issuer !== "string" || principal.issuer.trim().length === 0 ||
      !trustedIssuers.includes(principal.issuer)) {
    return deny("principal_not_verified");
  }

  if (operation.status !== "enabled" ||
      typeof operation.operation_id !== "string" || operation.operation_id.trim().length === 0 ||
      !Array.isArray(operation.required_capabilities) || operation.required_capabilities.length === 0 ||
      !operation.required_capabilities.every((capability) =>
        typeof capability === "string" && capability.trim().length > 0) ||
      new Set(operation.required_capabilities).size !== operation.required_capabilities.length ||
      !Array.isArray(operation.allowed_modes) ||
      !operation.allowed_modes.every((allowedMode) =>
        typeof allowedMode === "string" && allowedMode.trim().length > 0)) {
    return deny("operation_not_enabled_or_invalid");
  }

  if (!operation.allowed_modes.includes(mode)) return deny("mode_not_allowed");

  if (typeof resource.resource_type !== "string" || resource.resource_type.trim().length === 0 ||
      typeof resource.resource_id !== "string" || resource.resource_id.trim().length === 0) {
    return deny("invalid_resource_scope");
  }

  const instant = Date.parse(now);
  const activeMatches = [];

  for (const grant of grants) {
    if (!isRecord(grant) || !EFFECTS.has(grant.effect) ||
        !GRANT_STATES.has(grant.status) || grant.status !== "active") continue;
    if (grant.principal_id !== principal.principal_id ||
        !operation.required_capabilities.includes(grant.capability_id)) continue;
    if (grant.resource_type !== resource.resource_type ||
        grant.resource_id !== resource.resource_id || grant.mode !== mode) continue;
    if (typeof grant.issuer !== "string" || grant.issuer.trim().length === 0 ||
        !trustedIssuers.includes(grant.issuer)) continue;
    if (!validTime(grant.valid_from) || !validTime(grant.expires_at)) continue;

    const start = Date.parse(grant.valid_from);
    const end = Date.parse(grant.expires_at);
    if (end <= start || instant < start || instant >= end) continue;
    activeMatches.push(grant);
  }

  const deniedCapabilities = operation.required_capabilities.filter((capability) =>
    activeMatches.some((grant) => grant.capability_id === capability && grant.effect === "deny")
  );
  if (deniedCapabilities.length > 0) {
    return deny("explicit_deny", { denied_capabilities: deniedCapabilities });
  }

  const missingCapabilities = operation.required_capabilities.filter((capability) =>
    !activeMatches.some((grant) => grant.capability_id === capability && grant.effect === "allow")
  );
  if (missingCapabilities.length > 0) {
    return deny("missing_or_out_of_scope_grant", { missing_capabilities: missingCapabilities });
  }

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
