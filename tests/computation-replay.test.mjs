import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { canonicalJson, executeWorksheetReplay, sha256 } from "../src/books/computation-replay.mjs";
const schema = JSON.parse(readFileSync(new URL("../schemas/computation-run/1.0.0.schema.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validateRecord = ajv.compile(schema);

const worksheet = JSON.parse(readFileSync(new URL("../examples/arithmetic-worksheets/engagement-rate-1.0.0.json", import.meta.url), "utf8"));
const request = (overrides = {}) => ({
  run_id: "engagement-replay-001",
  worksheet,
  inputs: { impressions: 1000, reactions: 80, comments: 10, shares: 10 },
  expected_output: { output_name: "engagement_rate", value: 10, unit: "percent", precision: 2 },
  resource_bounds: { max_seconds: 5, max_steps: 100 },
  provenance: { created_at: "2026-12-12T18:00:00-05:00", recorded_by: "Sprint 009 test" },
  limitations: ["A worksheet replay is not a formal proof or clinical finding."],
  ...overrides
});

test("canonical JSON is independent of object insertion order", () => {
  assert.equal(canonicalJson({ b: 2, a: 1 }), canonicalJson({ a: 1, b: 2 }));
  assert.equal(sha256({ b: 2, a: 1 }), sha256({ a: 1, b: 2 }));
});

test("executes a worksheet and emits a schema-shaped replay record", () => {
  const record = executeWorksheetReplay(request());
  assert.equal(record.status, "REPLAYED_MATCH");
  assert.equal(validateRecord(record), true, JSON.stringify(validateRecord.errors));
  assert.deepEqual(record.actual_output, request().expected_output);
  assert.equal(record.engine.deterministic, true);
  assert.equal(record.evidence.length, 3);
  assert.match(record.workload.source_sha256, /^[a-f0-9]{64}$/);
});

test("detects expected-output mismatch without silently changing expectation", () => {
  const expected = { output_name: "engagement_rate", value: 9, unit: "percent", precision: 2 };
  const record = executeWorksheetReplay(request({ expected_output: expected }));
  assert.equal(record.status, "REPLAY_MISMATCH");
  assert.equal(validateRecord(record), true, JSON.stringify(validateRecord.errors));
  assert.deepEqual(record.expected_output, expected);
  assert.equal(record.actual_output.value, 10);
  assert.ok(record.limitations.length > 1);
});

test("rejects a task whose expression exceeds its step budget", () => {
  assert.throws(() => executeWorksheetReplay(request({ resource_bounds: { max_seconds: 5, max_steps: 1 } })), (error) => error.code === "RESOURCE_LIMIT");
});

test("rejects oversized input payloads", () => {
  assert.throws(() => executeWorksheetReplay(request({ inputs: { ...request().inputs, extra: "x".repeat(300000) } })), /byte limit/);
});

test("rejects malformed provenance and bounds", () => {
  assert.throws(() => executeWorksheetReplay(request({ provenance: {} })), /provenance/);
  assert.throws(() => executeWorksheetReplay(request({ resource_bounds: { max_seconds: 5, max_steps: 0 } })), /max_steps/);
});

test("changed worksheet revision produces a different source digest", () => {
  const first = executeWorksheetReplay(request());
  const changed = { ...worksheet, title: "Changed title" };
  const second = executeWorksheetReplay(request({ worksheet: changed }));
  assert.notEqual(first.workload.source_sha256, second.workload.source_sha256);
});
