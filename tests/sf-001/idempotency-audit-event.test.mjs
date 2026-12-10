import test from "node:test";
import assert from "node:assert/strict";
import { buildIdempotencyAuditEvent } from "../../src/sf-001/idempotency-audit-event.mjs";

const common = {
  eventId: "IDEMP-AUDIT-001",
  namespaceId: "tenant-test-001",
  idempotencyKeyDigest: `sha256:${"a".repeat(64)}`,
  requestFingerprint: `sha256:${"b".repeat(64)}`,
  auditCorrelationId: "CORR-001",
  occurredAt: "2026-12-09T22:00:00Z",
  evidenceRefs: ["https://example.invalid/evidence/claim-001"]
};

test("builds a schema-shaped claim-created audit event", () => {
  const event = buildIdempotencyAuditEvent({ ...common, transition: "claim_created" });
  assert.equal(event.event_type, "idempotency_lifecycle_transition_recorded");
  assert.equal(event.prior_state, "unseen");
  assert.equal(event.state, "in_progress");
  assert.equal(event.execution_authorized, false);
});

test("maps every supported lifecycle transition to its defined state pair", () => {
  const expected = {
    claim_created: ["unseen", "in_progress"],
    claim_reused_in_progress: ["in_progress", "in_progress"],
    completed: ["in_progress", "completed"],
    outcome_unknown: ["in_progress", "outcome_unknown"],
    reconciled_completed: ["outcome_unknown", "completed"],
    reconciled_failed_retryable: ["outcome_unknown", "failed_retryable"],
    manual_review: ["outcome_unknown", "manual_review"]
  };
  for (const [transition, pair] of Object.entries(expected)) {
    const event = buildIdempotencyAuditEvent({ ...common, transition });
    assert.deepEqual([event.prior_state, event.state], pair);
  }
});

test("does not include a raw idempotency key", () => {
  const event = buildIdempotencyAuditEvent({ ...common, transition: "claim_created" });
  assert.equal("idempotencyKey" in event, false);
  assert.equal("idempotency_key" in event, false);
});

test("rejects unsupported transitions", () => {
  assert.throws(() => buildIdempotencyAuditEvent({ ...common, transition: "retry_anyway" }));
});

test("rejects malformed key digest and fingerprint", () => {
  assert.throws(() => buildIdempotencyAuditEvent({
    ...common, transition: "claim_created", idempotencyKeyDigest: "raw-key"
  }));
  assert.throws(() => buildIdempotencyAuditEvent({
    ...common, transition: "claim_created", requestFingerprint: "fingerprint"
  }));
});

test("rejects missing identifiers and invalid correlation", () => {
  assert.throws(() => buildIdempotencyAuditEvent({ ...common, transition: "claim_created", eventId: "" }));
  assert.throws(() => buildIdempotencyAuditEvent({ ...common, transition: "claim_created", namespaceId: " " }));
  assert.throws(() => buildIdempotencyAuditEvent({ ...common, transition: "claim_created", auditCorrelationId: "" }));
});

test("rejects malformed timestamps", () => {
  assert.throws(() => buildIdempotencyAuditEvent({
    ...common, transition: "claim_created", occurredAt: "yesterday"
  }));
});

test("requires unique absolute evidence URLs", () => {
  assert.throws(() => buildIdempotencyAuditEvent({
    ...common, transition: "claim_created", evidenceRefs: ["not a URL"]
  }));
  assert.throws(() => buildIdempotencyAuditEvent({
    ...common, transition: "claim_created",
    evidenceRefs: ["https://example.invalid/e", "https://example.invalid/e"]
  }));
});

test("freezes event and evidence list", () => {
  const event = buildIdempotencyAuditEvent({ ...common, transition: "claim_created" });
  assert.equal(Object.isFrozen(event), true);
  assert.equal(Object.isFrozen(event.evidence_refs), true);
});

test("preserves caller-provided event identity and correlation", () => {
  const event = buildIdempotencyAuditEvent({ ...common, transition: "completed" });
  assert.equal(event.event_id, common.eventId);
  assert.equal(event.audit_correlation_id, common.auditCorrelationId);
});
