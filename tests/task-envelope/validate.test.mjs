import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateTaskEnvelope } from "../../src/task-envelope/validate.mjs";

const fixture = JSON.parse(
  readFileSync(new URL("../../examples/task-envelope/test-only-example.json", import.meta.url), "utf8")
);

test("accepts the committed TEST_ONLY fixture", () => {
  assert.deepEqual(validateTaskEnvelope(fixture), { valid: true, errors: [] });
});

test("rejects a missing required field", () => {
  const input = { ...fixture };
  delete input.task_id;
  const result = validateTaskEnvelope(input);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.path === "$.task_id" && error.code === "required"));
});

test("rejects task types containing spaces", () => {
  const result = validateTaskEnvelope({ ...fixture, task_type: "seta docs.validate" });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.path === "$.task_type" && error.code === "invalid_format"));
});

test("rejects TEST_ONLY authorization in live mode", () => {
  const result = validateTaskEnvelope({ ...fixture, mode: "live" });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.code === "live_mode_not_permitted_for_decision"));
});

test("rejects additional top-level properties", () => {
  const result = validateTaskEnvelope({ ...fixture, unreviewed_flag: true });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.path === "$.unreviewed_flag"));
});

test("rejects unsupported principal types", () => {
  const result = validateTaskEnvelope({
    ...fixture,
    actor: { ...fixture.actor, principal_type: "unknown" }
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.path === "$.actor.principal_type"));
});

test("rejects duplicate authorization scopes", () => {
  const result = validateTaskEnvelope({
    ...fixture,
    authorization: { ...fixture.authorization, scope: ["docs.validate", "docs.validate"] }
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.code === "duplicate_item"));
});

test("rejects non-object payloads", () => {
  const result = validateTaskEnvelope({ ...fixture, payload: [] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.path === "$.payload" && error.code === "object_required"));
});


test("accepts APPROVED live mode structurally", () => {
  const result = validateTaskEnvelope({
    ...fixture,
    mode: "live",
    authorization: { decision: "APPROVED", scope: ["docs.validate"], approver: "TEST-APPROVER-001", approved_at: "2026-12-09T20:00:00-05:00", expires_at: "2026-12-10T20:00:00-05:00" }
  });
  assert.deepEqual(result, { valid: true, errors: [] });
});

test("rejects DENY in live mode", () => {
  const result = validateTaskEnvelope({
    ...fixture,
    mode: "live",
    authorization: { decision: "DENY", scope: ["docs.validate"] }
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.code === "live_mode_not_permitted_for_decision"));
});

test("rejects unknown authorization properties", () => {
  const result = validateTaskEnvelope({
    ...fixture,
    authorization: { ...fixture.authorization, bypass_policy: true }
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.path === "$.authorization.bypass_policy"));
});

test("rejects impossible calendar dates", () => {
  const result = validateTaskEnvelope({ ...fixture, created_at: "2026-02-31T20:00:00-05:00" });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.path === "$.created_at" && error.code === "invalid_datetime"));
});

test("rejects APPROVED without time-bounded approval metadata", () => {
  const result = validateTaskEnvelope({
    ...fixture,
    authorization: { decision: "APPROVED", scope: ["docs.validate"] }
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.code === "required_for_approval"));
});

test("rejects an empty authorization scope", () => {
  const result = validateTaskEnvelope({
    ...fixture,
    authorization: { decision: "TEST_ONLY", scope: [] }
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.code === "empty_scope"));
});
