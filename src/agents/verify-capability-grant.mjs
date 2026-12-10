import { createPublicKey, verify as verifySignature } from "node:crypto";

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function canonicalize(value) {
  if (Array.isArray(value)) return "[" + value.map(canonicalize).join(",") + "]";
  if (isRecord(value)) {
    return "{" + Object.keys(value).sort().map((key) =>
      JSON.stringify(key) + ":" + canonicalize(value[key])
    ).join(",") + "}";
  }
  if (value === null || typeof value === "string" || typeof value === "boolean" || typeof value === "number") {
    if (typeof value === "number" && !Number.isFinite(value)) throw new TypeError("non_finite_number");
    return JSON.stringify(value);
  }
  throw new TypeError("unsupported_grant_payload_value");
}

/**
 * Verify a signed capability grant against an out-of-band trusted issuer registry.
 * The registry and revocation snapshot are trust inputs and must not come from the
 * grant document or an agent-controlled context packet.
 *
 * Signature format: Ed25519 over UTF-8 canonical JSON of grant.payload.
 * This verifies grant authenticity and current registry status; it does not
 * independently authorize dispatch or replace task/delegation attenuation checks.
 */
export function verifyCapabilityGrant(grant, trust = {}, policy = {}) {
  const errors = [];
  const now = policy.now ?? Date.now();
  const maxRevocationAgeMs = policy.maxRevocationAgeMs ?? 5 * 60 * 1000;

  if (!isRecord(grant) || !isRecord(grant.payload)) {
    return { valid: false, errors: ["grant_envelope_required"], authorization_established: false };
  }
  const payload = grant.payload;
  const required = ["grant_id", "issuer_id", "key_id", "subject_agent_instance_id", "task_id",
    "capability_refs", "scope", "execution_class", "issued_at", "expires_at"];
  for (const field of required) {
    if (payload[field] === undefined || payload[field] === null || payload[field] === "") errors.push("missing_" + field);
  }
  if (grant.algorithm !== "Ed25519") errors.push("unsupported_signature_algorithm");
  if (typeof grant.signature !== "string" || !grant.signature) errors.push("signature_required");
  if (!Array.isArray(payload.capability_refs) || payload.capability_refs.length === 0 ||
      payload.capability_refs.some((x) => typeof x !== "string" || !x || x === "*") ||
      new Set(payload.capability_refs).size !== payload.capability_refs.length) errors.push("invalid_grant_capabilities");
  if (!isRecord(payload.scope) ||
      !Array.isArray(payload.scope.operation_ids) || payload.scope.operation_ids.length === 0 ||
      !Array.isArray(payload.scope.resource_ids) || payload.scope.resource_ids.length === 0 ||
      [...(payload.scope.operation_ids ?? []), ...(payload.scope.resource_ids ?? [])].some((x) => typeof x !== "string" || !x || x === "*")) {
    errors.push("invalid_grant_scope");
  }
  if (payload.execution_class !== "simulation") errors.push("execution_class_not_enabled");
  const issued = Date.parse(payload.issued_at);
  const expires = Date.parse(payload.expires_at);
  if (!Number.isFinite(issued) || !Number.isFinite(expires) || expires <= issued) errors.push("invalid_grant_time_window");
  else {
    if (issued > now) errors.push("grant_not_yet_valid");
    if (expires <= now) errors.push("grant_expired");
  }

  const issuer = isRecord(trust.issuers) ? trust.issuers[payload.issuer_id] : undefined;
  if (!isRecord(issuer) || issuer.status !== "trusted") errors.push("issuer_not_trusted");
  const key = issuer && isRecord(issuer.keys) ? issuer.keys[payload.key_id] : undefined;
  if (typeof key !== "string" || !key) errors.push("trusted_issuer_key_not_found");

  const checkedAt = issuer ? Date.parse(issuer.revocation_checked_at) : NaN;
  if (!Number.isFinite(checkedAt) || checkedAt > now || now - checkedAt > maxRevocationAgeMs) {
    errors.push("revocation_status_missing_or_stale");
  }
  if (issuer && Array.isArray(issuer.revoked_grant_ids) && issuer.revoked_grant_ids.includes(payload.grant_id)) {
    errors.push("grant_revoked");
  }

  if (errors.length === 0) {
    try {
      const publicKey = createPublicKey(key);
      const bytes = Buffer.from(canonicalize(payload), "utf8");
      const signature = Buffer.from(grant.signature, "base64");
      if (!verifySignature(null, bytes, publicKey, signature)) errors.push("invalid_grant_signature");
    } catch {
      errors.push("grant_signature_verification_error");
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    grant_id: typeof payload.grant_id === "string" ? payload.grant_id : null,
    issuer_id: typeof payload.issuer_id === "string" ? payload.issuer_id : null,
    subject_agent_instance_id: typeof payload.subject_agent_instance_id === "string" ? payload.subject_agent_instance_id : null,
    cryptographically_verified: errors.length === 0,
    authorization_established: false,
    result_kind: "trusted_issuer_grant_verification_only"
  };
}

export function canonicalizeCapabilityGrantPayload(payload) {
  if (!isRecord(payload)) throw new TypeError("grant_payload_object_required");
  return canonicalize(payload);
}
