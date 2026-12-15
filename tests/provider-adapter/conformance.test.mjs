import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  validateProviderAdapterContract,
  validateReferenceLookupInput,
  validateReferenceLookupOutput,
  preflightProviderAdapterInvocation,
  validateProviderAdapterResult,
  validateProviderAdapterDescriptor,
  classifyProviderAdapterReplay,
  redactProviderAdapterDiagnostics,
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
const inputFixture = JSON.parse(readFileSync(new URL("../../examples/provider-adapter/reference-lookup-input.synthetic.json", import.meta.url), "utf8"));
const outputFixture = JSON.parse(readFileSync(new URL("../../examples/provider-adapter/reference-lookup-output.synthetic.json", import.meta.url), "utf8"));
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

test("write adapters require scoped idempotency and simulation support", () => {
  const unsafe = { ...descriptor, side_effect_class: "irreversible_write", idempotency: { required: false, scope: "none" } };
  assert.ok(validateProviderAdapterDescriptor(unsafe).errors.some(e => e.code === "WRITE_ADAPTER_REQUIRES_SCOPED_IDEMPOTENCY"));
  const noSimulation = { ...descriptor, supported_modes: ["test"] };
  assert.ok(validateProviderAdapterDescriptor(noSimulation).errors.some(e => e.code === "SIMULATION_MODE_REQUIRED"));
});

test("duplicate known invocation reuses prior result instead of executing again", () => {
  assert.deepEqual(classifyProviderAdapterReplay({
    descriptor: { ...descriptor, idempotency: { required: true, scope: "task" } },
    idempotencyKey: "same-key", priorIdempotencyKey: "same-key", priorOutcome: "succeeded"
  }), { action: "reuse_prior_result", reason: "duplicate_invocation" });
});

test("ambiguous prior outcomes require reconciliation before retry", () => {
  assert.deepEqual(classifyProviderAdapterReplay({
    descriptor: { ...descriptor, idempotency: { required: true, scope: "task" } },
    idempotencyKey: "same-key", priorIdempotencyKey: "same-key", priorOutcome: "outcome_unknown"
  }), { action: "reconcile", reason: "prior_outcome_ambiguous" });
});

test("idempotency key conflicts are rejected", () => {
  assert.deepEqual(classifyProviderAdapterReplay({
    descriptor: { ...descriptor, idempotency: { required: true, scope: "task" } },
    idempotencyKey: "new-key", priorIdempotencyKey: "old-key", priorOutcome: "succeeded"
  }), { action: "reject", reason: "idempotency_key_conflict" });
});

test("nested diagnostic strings redact explicitly supplied secrets", () => {
  const value = { message: "token=abc123", nested: ["abc123", { detail: "safe" }] };
  assert.deepEqual(redactProviderAdapterDiagnostics(value, ["abc123"]), {
    message: "token=[REDACTED]", nested: ["[REDACTED]", { detail: "safe" }]
  });
});

test("synthetic reference lookup input matches its versioned payload schema", () => {
  assert.equal(validateReferenceLookupInput(inputFixture).valid, true);
  assert.equal(validateReferenceLookupInput({ ...inputFixture, source_family: "UNKNOWN" }).valid, false);
});

test("reference lookup output requires provenance for every returned record", () => {
  assert.equal(validateReferenceLookupOutput(outputFixture).valid, true);
  const incomplete = { ...outputFixture, found: true, records: [{ source_identifier: "X" }] };
  assert.equal(validateReferenceLookupOutput(incomplete).valid, false);
});

test("not-found reference result must not carry records", () => {
  const invalid = { ...outputFixture, records: [{ source_identifier: "X", source_url: "https://example.org/x", retrieved_at: "2026-12-14T20:00:00Z", license: "synthetic", content_hash_sha256: "a".repeat(64) }] };
  assert.equal(validateReferenceLookupOutput(invalid).valid, false);
});

test("idempotency-enabled adapters require an explicit disposition in results", () => {
  const strictDescriptor = { ...descriptor, idempotency: { required: true, scope: "task" } };
  const invalid = { ...result, idempotency_disposition: "not_applicable" };
  assert.ok(validateProviderAdapterResult({ descriptor: strictDescriptor, invocation, result: invalid }).errors.some(e => e.code === "IDEMPOTENCY_DISPOSITION_REQUIRED"));
});

test("unknown outcomes require unknown idempotency disposition", () => {
  const strictDescriptor = { ...descriptor, idempotency: { required: true, scope: "task" } };
  const invalid = { ...result, outcome: "outcome_unknown", retryable: false, idempotency_disposition: "new" };
  assert.ok(validateProviderAdapterResult({ descriptor: strictDescriptor, invocation, result: invalid }).errors.some(e => e.code === "UNKNOWN_OUTCOME_REQUIRES_UNKNOWN_IDEMPOTENCY_STATE"));
});

test("invalid prior outcomes fail closed", () => {
  assert.deepEqual(classifyProviderAdapterReplay({
    descriptor: { ...descriptor, idempotency: { required: true, scope: "task" } },
    idempotencyKey: "same-key", priorIdempotencyKey: "same-key", priorOutcome: "maybe"
  }), { action: "reject", reason: "prior_outcome_invalid" });
});

test("overlapping secrets are redacted longest-first without leaking suffixes", () => {
  const original = { detail: "credential=abc123; short=abc" };
  const copy = structuredClone(original);
  assert.deepEqual(redactProviderAdapterDiagnostics(original, ["abc", "abc123"]), {
    detail: "credential=[REDACTED]; short=[REDACTED]"
  });
  assert.deepEqual(original, copy);
});

test("empty and non-string redaction entries are ignored", () => {
  assert.equal(redactProviderAdapterDiagnostics("safe abc", ["", null, 7]), "safe abc");
});

test("cancellation classification distinguishes no request, unsupported and cooperative support", async () => {
  const { classifyProviderAdapterCancellation } = await import("../../src/provider-adapter/validate.mjs");
  assert.deepEqual(classifyProviderAdapterCancellation({ descriptor, cancellationRequested: false }), {
    action: "none", reason: "not_requested"
  });
  assert.deepEqual(classifyProviderAdapterCancellation({
    descriptor: { ...descriptor, cancellation: false }
  }), { action: "reject", reason: "cancellation_unsupported" });
  assert.deepEqual(classifyProviderAdapterCancellation({ descriptor }), {
    action: "request_cooperative_cancellation",
    reason: "descriptor_supports_cancellation",
    acknowledgement_required: true
  });
});
