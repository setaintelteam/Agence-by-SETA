import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const fixture = name => JSON.parse(readFileSync(new URL(`../../examples/adapters/${name}`, import.meta.url), "utf8"));
import { validateAdapterDescriptor, validateAdapterInvocation, validateAdapterResult } from "../../src/adapters/contract.mjs";

const descriptor = {
  contract_version: "1.0.0", adapter_id: "seta.docs.validator", task_type: "seta.docs.validate",
  version: "1.0.0", supported_modes: ["test", "simulation"],
  required_capabilities: ["docs.validate"], payload_schema: { type: "object" },
  timeout_ms: 5000, cancellation: "cooperative", idempotency: "process-local"
};
const invocation = {
  invocation_version: "1.0.0", task_id: "TASK-001", adapter_id: "seta.docs.validator",
  idempotency_key: "IDEMPOTENCY-001", mode: "simulation", payload: { target: "docs" },
  deadline_at: "2099-01-01T00:00:00.000Z"
};

test("accepts a valid versioned descriptor", () => {
  assert.deepEqual(validateAdapterDescriptor(descriptor), { valid: true, errors: [] });
});
test("rejects live mode, unbounded timeout, invalid payload schema and duplicate capabilities", () => {
  const result = validateAdapterDescriptor({
    ...descriptor, supported_modes: ["live"], timeout_ms: 999999,
    payload_schema: { type: "array" }, required_capabilities: ["x", "x"]
  });
  assert.equal(result.valid, false);
  for (const code of ["invalid_modes", "timeout_out_of_range", "object_schema_required", "invalid_capabilities"]) {
    assert.ok(result.errors.some(error => error.code === code), code);
  }
});
test("accepts a valid simulation invocation", () => {
  assert.deepEqual(validateAdapterInvocation(invocation), { valid: true, errors: [] });
});
test("rejects live invocation, missing fields and malformed deadline", () => {
  const result = validateAdapterInvocation({ ...invocation, mode: "live", task_id: "", deadline_at: "tomorrow" });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.code === "live_or_unknown_mode_rejected"));
  assert.ok(result.errors.some(error => error.code === "required_string"));
  assert.ok(result.errors.some(error => error.code === "invalid_datetime"));
});
test("accepts successful result only with output and no side-effect claim", () => {
  assert.equal(validateAdapterResult({
    result_version: "1.0.0", status: "SUCCEEDED", output: { ok: true },
    duration_ms: 12, side_effects: "not_claimed"
  }).valid, true);
});
test("requires structured errors for failed and timed-out results", () => {
  for (const status of ["FAILED", "TIMED_OUT"]) {
    assert.equal(validateAdapterResult({
      result_version: "1.0.0", status, side_effects: "not_claimed"
    }).valid, false);
  }
});
test("accepts cancellation and rejects unsupported result status or side-effect assertion", () => {
  assert.equal(validateAdapterResult({
    result_version: "1.0.0", status: "CANCELLED", side_effects: "not_claimed"
  }).valid, true);
  const invalid = validateAdapterResult({
    result_version: "1.0.0", status: "LIVE_EXECUTED", side_effects: "performed"
  });
  assert.equal(invalid.valid, false);
});

test("validates checked-in positive and negative conformance fixtures", () => {
  assert.equal(validateAdapterDescriptor(fixture("valid-descriptor-1.0.0.json")).valid, true);
  assert.equal(validateAdapterDescriptor(fixture("invalid-live-descriptor-1.0.0.json")).valid, false);
  assert.equal(validateAdapterInvocation(fixture("valid-invocation-1.0.0.json")).valid, true);
  assert.equal(validateAdapterInvocation(fixture("invalid-live-invocation-1.0.0.json")).valid, false);
  assert.equal(validateAdapterResult(fixture("valid-success-result-1.0.0.json")).valid, true);
  assert.equal(validateAdapterResult(fixture("valid-timeout-result-1.0.0.json")).valid, true);
});

test("rejects extra fields so contract versions cannot silently drift", () => {
  assert.ok(validateAdapterDescriptor({ ...descriptor, unexpected: true }).errors.some(e => e.code === "additional_property"));
  assert.ok(validateAdapterInvocation({ ...invocation, unexpected: true }).errors.some(e => e.code === "additional_property"));
  assert.ok(validateAdapterResult({
    result_version: "1.0.0", status: "CANCELLED", side_effects: "not_claimed", unexpected: true
  }).errors.some(e => e.code === "additional_property"));
});
