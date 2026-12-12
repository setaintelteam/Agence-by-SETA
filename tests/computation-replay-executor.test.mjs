import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { replayWorksheet, canonicalJson, sha256Canonical } from "../src/computation/replay-executor.mjs";

const worksheet = JSON.parse(readFileSync(new URL("../examples/arithmetic-worksheets/engagement-rate-1.0.0.json", import.meta.url), "utf8"));
const inputs = { impressions: 1000, reactions: 80, comments: 10, shares: 10 };
const expectedOutput = { output_name: "engagement_rate", value: 10, unit: "percent", precision: 2 };
const resourceBounds = { max_seconds: 5, max_steps: 1000 };
const schema = JSON.parse(readFileSync(new URL("../schemas/computation-run/1.0.0.schema.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

function replay(overrides = {}) {
  return replayWorksheet({
    runId: "worksheet-replay-test-001", worksheet, inputs,
    expectedOutput, resourceBounds, ...overrides
  });
}

test("replays a pinned worksheet and emits a schema-valid matching record", () => {
  const record = replay();
  assert.equal(record.status, "REPLAYED_MATCH");
  assert.deepEqual(record.actual_output, expectedOutput);
  assert.equal(record.workload.source_sha256, sha256Canonical(worksheet));
  assert.equal(validate(record), true, JSON.stringify(validate.errors));
});

test("records a mismatch without changing the expected output", () => {
  const wrong = { ...expectedOutput, value: 11 };
  const record = replay({ expectedOutput: wrong });
  assert.equal(record.status, "REPLAY_MISMATCH");
  assert.deepEqual(record.expected_output, wrong);
  assert.equal(record.actual_output.value, 10);
  assert.equal(validate(record), true, JSON.stringify(validate.errors));
});

test("detects changed inputs through a distinct digest and output", () => {
  const first = replay();
  const second = replay({ inputs: { ...inputs, reactions: 81 } });
  assert.notEqual(first.evidence[0].sha256, second.evidence[0].sha256);
  assert.equal(second.status, "REPLAY_MISMATCH");
});

test("pins the exact worksheet revision by canonical digest", () => {
  const first = replay();
  const second = replay({ worksheet: { ...worksheet, version: "1.0.1" } });
  assert.notEqual(first.workload.source_sha256, second.workload.source_sha256);
});

test("rejects requests exceeding the caller step limit before evaluation", () => {
  const record = replay({ resourceBounds: { max_seconds: 5, max_steps: 1 } });
  assert.equal(record.status, "REJECTED");
  assert.equal(record.reason, "step_limit_exceeded");
});

test("rejects unsupported memory enforcement instead of implying it exists", () => {
  assert.throws(() => replay({ resourceBounds: { ...resourceBounds, max_memory_mb: 64 } }), /memory_limit_enforcement_not_supported/);
});

test("rejects malformed run identifiers and missing expected outputs", () => {
  assert.throws(() => replay({ runId: "INVALID ID" }), /invalid_run_id/);
  assert.throws(() => replay({ expectedOutput: undefined }), /expected_output_required/);
});

test("canonical JSON sorts object keys recursively", () => {
  assert.equal(canonicalJson({ z: 1, a: { y: 2, b: 3 } }), '{"a":{"b":3,"y":2},"z":1}');
  assert.equal(sha256Canonical({ a: 1, b: 2 }), sha256Canonical({ b: 2, a: 1 }));
});

test("rejects non-finite values during digest canonicalization", () => {
  assert.throws(() => sha256Canonical({ value: Number.NaN }), /non_finite_value_not_canonical/);
});
