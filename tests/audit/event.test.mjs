import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createAuditEvent, validateAuditEvent } from "../../src/audit/event.mjs";

const valid = {
  event_version: "1.0.0",
  event_id: "EVT-2026-0001",
  event_type: "AUTHORIZATION_DECIDED",
  occurred_at: "2026-12-10T12:00:00.000Z",
  actor: { principal_ref: "PRINCIPAL-HASH-001", issuer: "seta.test", verified: true },
  task: { task_id: "TASK-001", task_type: "seta.docs.validate" },
  action: "seta.docs.validate",
  resource_ref: "RESOURCE-OPAQUE-001",
  policy: { decision: "ALLOW_TEST_OR_SIMULATION", reason_codes: [] },
  approval_ref: "APPROVAL-REF-001",
  adapter: { adapter_id: "seta.docs.validator", version: "1.0.0" },
  result: { status: "SUCCEEDED" },
  correlation_id: "CORRELATION-001",
  idempotency_fingerprint: "sha256:" + "a".repeat(64)
};

test("accepts a minimal metadata-only audit event", () => {
  const minimal = {
    event_version: "1.0.0", event_id: "EVT-0001",
    event_type: "TASK_RECEIVED", occurred_at: "2026-12-10T12:00:00Z",
    actor: { principal_ref: "PRINCIPAL-001", verified: false },
    task: { task_id: "TASK-001", task_type: "seta.docs.validate" },
    action: "seta.docs.validate",
    policy: { decision: "NOT_EVALUATED", reason_codes: [] },
    correlation_id: "CORRELATION-001"
  };
  assert.equal(validateAuditEvent(minimal).valid, true);
});

test("validates full event metadata and freezes constructed records", () => {
  assert.equal(validateAuditEvent(valid).valid, true);
  const event = createAuditEvent(valid);
  assert.equal(Object.isFrozen(event), true);
  assert.equal(Object.isFrozen(event.actor), true);
  assert.equal(Object.isFrozen(event.policy.reason_codes), true);
});

test("rejects raw credentials, payloads, output, and arbitrary metadata", () => {
  for (const key of ["credential", "access_token", "payload", "output", "message", "metadata", "headers"]) {
    const candidate = { ...valid, [key]: "must-not-be-recorded" };
    assert.equal(validateAuditEvent(candidate).valid, false, key);
    assert.throws(() => createAuditEvent(candidate), /invalid_audit_event/);
  }
});

test("rejects personal identifiers in place of a pseudonymous principal reference", () => {
  const candidate = { ...valid, actor: { ...valid.actor, principal_ref: "person@example.com" } };
  assert.equal(validateAuditEvent(candidate).valid, false);
});

test("rejects invalid policy decisions, raw idempotency keys, and malformed result fields", () => {
  assert.equal(validateAuditEvent({ ...valid, policy: { decision: "ALLOW_LIVE", reason_codes: [] } }).valid, false);
  assert.equal(validateAuditEvent({ ...valid, idempotency_fingerprint: "raw-secret-key" }).valid, false);
  assert.equal(validateAuditEvent({ ...valid, result: { status: "SUCCEEDED", output: "raw output" } }).valid, false);
});

test("rejects unknown event types and malformed timestamps", () => {
  assert.equal(validateAuditEvent({ ...valid, event_type: "CUSTOM_EVENT" }).valid, false);
  assert.equal(validateAuditEvent({ ...valid, occurred_at: "not-a-date" }).valid, false);
});

test("checked-in audit fixtures match the executable contract", () => {
  const validFixture = JSON.parse(readFileSync(new URL("../../examples/audit/valid-audit-event-1.0.0.json", import.meta.url), "utf8"));
  const invalidFixture = JSON.parse(readFileSync(new URL("../../examples/audit/invalid-sensitive-audit-event-1.0.0.json", import.meta.url), "utf8"));
  assert.equal(validateAuditEvent(validFixture).valid, true);
  assert.equal(validateAuditEvent(invalidFixture).valid, false);
});

test("rejects timestamps without timezone or with impossible calendar dates", () => {
  assert.equal(validateAuditEvent({ ...valid, occurred_at: "2026-12-10T12:00:00" }).valid, false);
  assert.equal(validateAuditEvent({ ...valid, occurred_at: "2026-02-31T12:00:00Z" }).valid, false);
});
