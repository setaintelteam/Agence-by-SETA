import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  validateProviderAdapterContract,
  preflightProviderAdapterInvocation,
  validateProviderAdapterResult,
  runProviderAdapterConformance
} from "../../src/provider-adapter/validate.mjs";

const descriptor = JSON.parse(readFileSync(new URL("../../examples/provider-adapter/read-only-reference-adapter-1.0.0.json", import.meta.url), "utf8"));
const now = Date.parse("2026-12-14T20:00:00Z");
const invocation = {
  kind: "adapter_invocation", task_id: "test-task-001", correlation_id: "test-correlation-001",
  adapter_id: descriptor.adapter_id, adapter_version: descriptor.adapter_version,
  operation: "reference.lookup", mode: "simulation", input: { accession: "SYNTHETIC-001" },
  granted_capabilities: ["reference.read"], idempotency_key: null, deadline: "2026-12-14T21:00:00Z"
};
const result = {
  kind: "adapter_result", task_id: invocation.task_id, adapter_id: descriptor.adapter_id,
  adapter_version: descriptor.adapter_version, outcome: "succeeded", mode_used: "simulation",
  provider_reference: "synthetic-fixture-only", output: { found: false, fixture: true }, error: null,
  started_at: "2026-12-14T20:00:01Z", completed_at: "2026-12-14T20:00:02Z",
  retryable: false, idempotency_disposition: "not_applicable"
};

test("descriptor fixture conforms to the shared schema", () => {
  assert.equal(validateProviderAdapterContract(descriptor).valid, true);
});

test("valid simulation invocation passes preflight", () => {
  assert.deepEqual(preflightProviderAdapterInvocation({ descriptor, invocation, now }), { allowed: true, errors: [] });
});

test("unknown operation is rejected before adapter invocation", () => {
  const bad = { ...invocation, operation: "reference.delete" };
  assert.ok(preflightProviderAdapterInvocation({ descriptor, invocation: bad, now }).errors.some(e => e.code === "OPERATION_UNSUPPORTED"));
});

test("unsupported live mode is rejected before adapter invocation", () => {
  const bad = { ...invocation, mode: "live" };
  assert.ok(preflightProviderAdapterInvocation({ descriptor, invocation: bad, now }).errors.some(e => e.code === "MODE_UNSUPPORTED"));
});

test("required idempotency key is enforced", () => {
  const strictDescriptor = { ...descriptor, idempotency: { required: true, scope: "task" } };
  assert.ok(preflightProviderAdapterInvocation({ descriptor: strictDescriptor, invocation, now }).errors.some(e => e.code === "IDEMPOTENCY_KEY_REQUIRED"));
});

test("missing required capability is denied", () => {
  const bad = { ...invocation, granted_capabilities: [] };
  assert.ok(preflightProviderAdapterInvocation({ descriptor, invocation: bad, now }).errors.some(e => e.code === "CAPABILITY_DENIED"));
});

test("expired deadline is rejected", () => {
  const bad = { ...invocation, deadline: "2026-12-14T19:59:59Z" };
  assert.ok(preflightProviderAdapterInvocation({ descriptor, invocation: bad, now }).errors.some(e => e.code === "DEADLINE_EXCEEDED"));
});

test("result identity and mode must match invocation", () => {
  const bad = { ...result, mode_used: "test" };
  assert.ok(validateProviderAdapterResult({ descriptor, invocation, result: bad }).errors.some(e => e.code === "RESULT_MODE_MISMATCH"));
});

test("success requires output and no error", () => {
  const bad = { ...result, output: null };
  assert.ok(validateProviderAdapterResult({ descriptor, invocation, result: bad }).errors.some(e => e.code === "SUCCESS_RESULT_SHAPE_INVALID"));
});

test("unknown outcome cannot be marked automatically retryable", () => {
  const bad = { ...result, outcome: "outcome_unknown", retryable: true };
  assert.ok(validateProviderAdapterResult({ descriptor, invocation, result: bad }).errors.some(e => e.code === "UNKNOWN_OUTCOME_MUST_NOT_AUTO_RETRY"));
});

test("conformance run accepts the synthetic read-only simulation fixture", () => {
  const check = runProviderAdapterConformance({ descriptor, invocation, result, now });
  assert.equal(check.passed, true);
});
