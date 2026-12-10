/**
 * Pure builder for SF-001 idempotency lifecycle audit events.
 * Raw idempotency keys are deliberately excluded; callers provide a
 * SHA-256 digest and a separately computed request fingerprint.
 * This creates an event object only; it does not append or persist it.
 */
const transitions = Object.freeze({
  claim_created: ["unseen", "in_progress"],
  claim_reused_in_progress: ["in_progress", "in_progress"],
  completed: ["in_progress", "completed"],
  outcome_unknown: ["in_progress", "outcome_unknown"],
  reconciled_completed: ["outcome_unknown", "completed"],
  reconciled_failed_retryable: ["outcome_unknown", "failed_retryable"],
  manual_review: ["outcome_unknown", "manual_review"]
});
const sha256 = /^sha256:[a-f0-9]{64}$/;

function text(value, name) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new TypeError(`${name} must be a non-empty string`);
  }
  return value;
}

function dateTime(value) {
  text(value, "occurred_at");
  if (!Number.isFinite(Date.parse(value)) || !/^\d{4}-\d\d-\d\dT/.test(value)) {
    throw new TypeError("occurred_at must be an ISO date-time");
  }
  return value;
}

export function buildIdempotencyAuditEvent(input = {}) {
  const {
    eventId, namespaceId, idempotencyKeyDigest, requestFingerprint,
    transition, auditCorrelationId, occurredAt, evidenceRefs = []
  } = input;
  const pair = transitions[transition];
  if (!pair) throw new TypeError("unsupported idempotency transition");
  text(eventId, "eventId");
  text(namespaceId, "namespaceId");
  text(auditCorrelationId, "auditCorrelationId");
  if (!sha256.test(idempotencyKeyDigest ?? "")) {
    throw new TypeError("idempotencyKeyDigest must be a sha256 digest");
  }
  if (!sha256.test(requestFingerprint ?? "")) {
    throw new TypeError("requestFingerprint must be a sha256 digest");
  }
  dateTime(occurredAt);
  if (!Array.isArray(evidenceRefs) || evidenceRefs.some((ref) => {
    if (typeof ref !== "string") return true;
    try { return new URL(ref).protocol === ""; } catch { return true; }
  })) {
    throw new TypeError("evidenceRefs must contain valid absolute URLs");
  }
  if (new Set(evidenceRefs).size !== evidenceRefs.length) {
    throw new TypeError("evidenceRefs must be unique");
  }

  return Object.freeze({
    event_version: "1.0.0",
    event_id: eventId,
    event_type: "idempotency_lifecycle_transition_recorded",
    namespace_id: namespaceId,
    idempotency_key_digest: idempotencyKeyDigest,
    request_fingerprint: requestFingerprint,
    transition,
    prior_state: pair[0],
    state: pair[1],
    audit_correlation_id: auditCorrelationId,
    occurred_at: occurredAt,
    evidence_refs: Object.freeze([...evidenceRefs]),
    execution_authorized: false
  });
}
