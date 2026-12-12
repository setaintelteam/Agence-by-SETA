import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { replayWorksheet } from "../src/books/computation-replay.mjs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const worksheet = JSON.parse(readFileSync(new URL("../examples/arithmetic-worksheets/engagement-rate-1.0.0.json", import.meta.url), "utf8"));
const inputs = { impressions: 1000, reactions: 80, comments: 10, shares: 10 };
const expectedOutput = { output_name: "engagement_rate", value: 10, unit: "percent", precision: 2 };
const schema = JSON.parse(readFileSync(new URL("../schemas/computation-run/1.0.0.schema.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validateRecord = ajv.compile(schema);

test("replays a pinned offline worksheet and matches expected output", () => {
  const record = replayWorksheet({ worksheet, inputs, expectedOutput });
  assert.equal(record.status, "REPLAYED_MATCH");
  assert.equal(record.actual_output.value, 10);
  assert.equal(record.workload.source_sha256.length, 64);
  assert.equal(record.evidence.length, 2);
  assert.equal(record.engine.deterministic, true);
});

test("records a mismatch instead of silently changing the expected result", () => {
  const record = replayWorksheet({
    worksheet, inputs,
    expectedOutput: { ...expectedOutput, value: 9.99 }
  });
  assert.equal(record.status, "REPLAY_MISMATCH");
  assert.equal(record.expected_output.value, 9.99);
  assert.equal(record.actual_output.value, 10);
  assert.ok(record.limitations.length > 0);
});

test("canonical input and output digests do not depend on object key order", () => {
  const reordered = { shares: 10, comments: 10, reactions: 80, impressions: 1000 };
  const first = replayWorksheet({ worksheet, inputs, expectedOutput });
  const second = replayWorksheet({ worksheet, inputs: reordered, expectedOutput });
  assert.equal(first.evidence[0].sha256, second.evidence[0].sha256);
  assert.equal(first.evidence[1].sha256, second.evidence[1].sha256);
});

test("rejects invalid worksheet inputs through the bounded runtime", () => {
  assert.throws(() => replayWorksheet({
    worksheet,
    inputs: { ...inputs, impressions: 0 },
    expectedOutput
  }), /below its minimum/);
});

test("rejects a missing expected output object", () => {
  assert.throws(() => replayWorksheet({ worksheet, inputs, expectedOutput: null }), /expectedOutput must be an object/);
});

test("rejects blank provenance actor", () => {
  assert.throws(() => replayWorksheet({ worksheet, inputs, expectedOutput, recordedBy: " " }), /recordedBy must be a non-empty string/);
});

test("emitted replay record conforms to the computation-run schema", () => {
  const record = replayWorksheet({ worksheet, inputs, expectedOutput });
  assert.equal(validateRecord(record), true, JSON.stringify(validateRecord.errors));
});
