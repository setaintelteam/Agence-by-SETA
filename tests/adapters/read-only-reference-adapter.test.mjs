import test from "node:test";
import assert from "node:assert/strict";
import { createReadOnlyReferenceAdapter, READ_ONLY_REFERENCE_DESCRIPTOR, classifyAdapterFailure } from "../../src/adapters/read-only-reference-adapter.mjs";

const adapter = createReadOnlyReferenceAdapter({ records: { "REC-1": { label: "fixture", count: 3 } } });
const base = {
  task_id: "TASK-1",
  operation_id: "fixture.record.read",
  mode: "test",
  capabilities: ["fixture.record.read"],
  input: { record_id: "REC-1" },
  idempotency_key: "read-REC-1"
};

test("publishes an explicit read-only descriptor with no live mode", () => {
  assert.equal(READ_ONLY_REFERENCE_DESCRIPTOR.side_effect_class, "read_only");
  assert.deepEqual(READ_ONLY_REFERENCE_DESCRIPTOR.supported_modes, ["simulation", "test"]);
  assert.equal(READ_ONLY_REFERENCE_DESCRIPTOR.idempotency.declared, true);
});

test("returns a normalized result bound to adapter and task identity", async () => {
  const result = await adapter.invoke(base);
  assert.equal(result.outcome, "succeeded");
  assert.equal(result.task_id, "TASK-1");
  assert.equal(result.adapter_id, READ_ONLY_REFERENCE_DESCRIPTOR.adapter_id);
  assert.deepEqual(result.output, { label: "fixture", count: 3 });
});

test("rejects live mode", async () => {
  assert.equal((await adapter.invoke({ ...base, mode: "live" })).error.code, "MODE_UNSUPPORTED");
});

test("rejects undeclared operation", async () => {
  assert.equal((await adapter.invoke({ ...base, operation_id: "fixture.record.write" })).error.code, "OPERATION_UNSUPPORTED");
});

test("rejects missing capability declaration", async () => {
  assert.equal((await adapter.invoke({ ...base, capabilities: [] })).error.code, "CAPABILITY_DENIED");
});

test("rejects malformed input", async () => {
  assert.equal((await adapter.invoke({ ...base, input: {} })).error.code, "INPUT_INVALID");
});

test("returns a stable not-found classification", async () => {
  const result = await adapter.invoke({ ...base, input: { record_id: "missing" } });
  assert.equal(result.error.code, "RECORD_NOT_FOUND");
  assert.equal(result.retryable, false);
});

test("rejects secret-like fields in fixture data", () => {
  assert.throws(() => createReadOnlyReferenceAdapter({ records: { "REC-2": { access_token: "do-not-store" } } }), /secret-like/);
});

test("classifies only explicitly transient failures as retryable", () => {
  assert.deepEqual(classifyAdapterFailure("RATE_LIMITED"), { code: "RATE_LIMITED", retryable: true });
  assert.deepEqual(classifyAdapterFailure("CAPABILITY_DENIED"), { code: "CAPABILITY_DENIED", retryable: false });
});
