import test from "node:test";
import assert from "node:assert/strict";
import { digestCanonicalRequest, validateDecisionRecordSemantics } from "../../src/authorization/validate-decision-record.mjs";

const request = {
  operation_id: "docs.task.validate",
  resource_type: "task-envelope",
  resource_id: "TASK-001",
  mode: "test",
  parameters: { z: 2, a: 1 }
};
const base = {
  operation_id: request.operation_id,
  resource_type: request.resource_type,
  resource_id: request.resource_id,
  mode: request.mode,
  request_digest: digestCanonicalRequest(request),
  evaluated_at: "2026-12-10T20:00:00Z",
  expires_at: "2026-12-10T20:05:00Z",
  execution_authorized: false,
  decision: "deny",
  reason_code: "missing_approval_evidence"
};

test("accepts an exact, unexpired, non-live decision record", () => {
  assert.deepEqual(validateDecisionRecordSemantics(base, request, "2026-12-10T20:01:00Z"), { valid: true, errors: [] });
});

test("canonical digest is independent of object key insertion order", () => {
  const reordered = { parameters: { a: 1, z: 2 }, mode: "test", resource_id: "TASK-001", resource_type: "task-envelope", operation_id: "docs.task.validate" };
  assert.equal(digestCanonicalRequest(request), digestCanonicalRequest(reordered));
});

test("canonical digest changes when a material request value changes", () => {
  assert.notEqual(digestCanonicalRequest(request), digestCanonicalRequest({ ...request, resource_id: "TASK-002" }));
});

test("rejects a digest that does not bind the request", () => {
  assert.ok(validateDecisionRecordSemantics({ ...base, request_digest: "sha256:" + "0".repeat(64) }, request, "2026-12-10T20:01:00Z").errors.includes("request_digest_mismatch"));
});

test("rejects resource substitution", () => {
  const result = validateDecisionRecordSemantics(base, { ...request, resource_id: "TASK-OTHER" }, "2026-12-10T20:01:00Z");
  assert.ok(result.errors.includes("request_resource_id_mismatch"));
  assert.ok(result.errors.includes("request_digest_mismatch"));
});

test("rejects operation and mode substitution", () => {
  const result = validateDecisionRecordSemantics(base, { ...request, operation_id: "docs.task.delete", mode: "simulation" }, "2026-12-10T20:01:00Z");
  assert.ok(result.errors.includes("request_operation_id_mismatch"));
  assert.ok(result.errors.includes("request_mode_mismatch"));
});

test("rejects an expired decision", () => {
  assert.ok(validateDecisionRecordSemantics(base, request, "2026-12-10T20:05:00Z").errors.includes("decision_expired"));
});

test("rejects a decision evaluated in the future", () => {
  assert.ok(validateDecisionRecordSemantics({ ...base, evaluated_at: "2026-12-10T20:02:00Z" }, request, "2026-12-10T20:01:00Z").errors.includes("decision_from_future"));
});

test("rejects non-positive validity windows", () => {
  assert.ok(validateDecisionRecordSemantics({ ...base, expires_at: base.evaluated_at }, request, "2026-12-10T20:01:00Z").errors.includes("non_positive_validity_window"));
});

test("rejects live-mode allow records", () => {
  const liveRequest = { ...request, mode: "live" };
  const liveRecord = { ...base, mode: "live", request_digest: digestCanonicalRequest(liveRequest), decision: "allow", reason_code: "approved_scope_match" };
  assert.ok(validateDecisionRecordSemantics(liveRecord, liveRequest, "2026-12-10T20:01:00Z").errors.includes("live_mode_must_deny"));
});

test("rejects execution-authorized records", () => {
  assert.ok(validateDecisionRecordSemantics({ ...base, execution_authorized: true }, request, "2026-12-10T20:01:00Z").errors.includes("execution_must_remain_disabled"));
});

test("rejects malformed timestamps", () => {
  assert.ok(validateDecisionRecordSemantics({ ...base, expires_at: "2026-02-30T00:00:00Z" }, request, "2026-12-10T20:01:00Z").errors.includes("invalid_record_timestamp"));
});

test("rejects non-JSON canonical input", () => {
  assert.throws(() => digestCanonicalRequest({ bad: undefined }), /JSON values/);
});

test("rejects invalid outer inputs", () => {
  assert.deepEqual(validateDecisionRecordSemantics(null, request, "2026-12-10T20:01:00Z"), { valid: false, errors: ["invalid_input"] });
});
