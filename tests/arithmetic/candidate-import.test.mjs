import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { evaluateArithmeticBenchmark } from "../../src/arithmetic/benchmark-runner.mjs";
import { assertCandidateRunWindow } from "../../src/arithmetic/candidate-submission.mjs";

const readJson = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
const schema = await readJson("../../schemas/arithmetic-benchmark-candidate/1.0.0.schema.json");
const candidate = await readJson("../../examples/arithmetic-benchmarks/candidate-submission-synthetic-1.0.0.json");
const suite = await readJson("../../examples/arithmetic-benchmarks/core-integer-balanced-ternary-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

test("accepts a version-pinned candidate submission fixture", () => {
  assert.equal(validate(candidate), true, JSON.stringify(validate.errors));
});

test("scores candidate responses with exact structural matching", () => {
  const report = evaluateArithmeticBenchmark(suite, candidate);
  assert.equal(report.total_cases, 9);
  assert.equal(report.passed_cases, 9);
  assert.equal(report.failed_cases, 0);
  assert.equal(report.accuracy, 1);
});

test("rejects floating model revisions and invalid track names", () => {
  const floating = structuredClone(candidate);
  floating.model.revision = "main";
  assert.equal(validate(floating), false);
  const invalidTrack = structuredClone(candidate);
  invalidTrack.track = "free_thinking";
  assert.equal(validate(invalidTrack), false);
});

test("candidate run timestamps cannot be reversed", () => {
  const reversed = structuredClone(candidate);
  reversed.run.completed_at = "2026-12-14T19:00:00.000Z";
  assert.throws(() => assertCandidateRunWindow(reversed), /candidate_run_time_order_invalid/);
});

test("runner rejects duplicate or unknown response IDs", () => {
  const duplicate = structuredClone(candidate);
  duplicate.responses.push(duplicate.responses[0]);
  assert.throws(() => evaluateArithmeticBenchmark(suite, duplicate), /candidate_response_has_unknown_duplicate_or_missing_case/);
  const unknown = structuredClone(candidate);
  unknown.responses[0].case_id = "NOT.IN.SUITE";
  assert.throws(() => evaluateArithmeticBenchmark(suite, unknown), /candidate_response_has_unknown_duplicate_or_missing_case/);
});
