export const ISH_POLICY_VERSION = "1.0.0";

export function evaluateIshPermission({ principal, action, resourceId, grant, now = new Date() } = {}) {
  const deny = reason => ({ allowed: false, decision: "DENY", reason, policy_version: ISH_POLICY_VERSION });
  if (typeof principal !== "string" || !principal.trim()) return deny("PRINCIPAL_REQUIRED");
  if (typeof action !== "string" || !action.trim()) return deny("ACTION_REQUIRED");
  if (typeof resourceId !== "string" || !resourceId.trim()) return deny("RESOURCE_SCOPE_REQUIRED");
  if (!grant || typeof grant !== "object" || Array.isArray(grant)) return deny("NO_PERMISSION_GRANT");
  if (grant.lifecycle !== "active") return deny("GRANT_NOT_ACTIVE");
  if (grant.principal !== principal) return deny("PRINCIPAL_MISMATCH");
  if (grant.resource_id !== resourceId) return deny("RESOURCE_SCOPE_MISMATCH");
  if (!Array.isArray(grant.actions) || !grant.actions.includes(action)) return deny("ACTION_NOT_GRANTED");
  if (typeof grant.expires_at !== "string" || !Number.isFinite(Date.parse(grant.expires_at))) return deny("GRANT_EXPIRY_INVALID");
  if (Date.parse(grant.expires_at) <= now.getTime()) return deny("GRANT_EXPIRED");
  return { allowed: true, decision: "ALLOW", reason: "ACTIVE_SCOPED_GRANT_MATCH", policy_version: ISH_POLICY_VERSION };
}

export function getIshPolicySummary() {
  return {
    policy_version: ISH_POLICY_VERSION,
    default_decision: "DENY",
    enforcement_location: "trusted-service-boundary-required",
    grant_requirements: ["active lifecycle", "exact principal match", "exact resource scope", "explicit action", "unexpired grant"],
    write_actions_enabled: false,
    production_authorization_available: false
  };
}
