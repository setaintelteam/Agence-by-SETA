import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { evaluateArithmeticBenchmark, executeReferenceCase, runReferenceSuite } from "../../src/arithmetic/benchmark-runner.mjs";

const suite = JSON.parse(await readFile(new URL("../../examples/arithmetic-benchmarks/core-integer-balanced-ternary-1.0.0.json", import.meta.url), "utf8"));
const model = { model_id: "fixture-model/example", revision: "0123456789abcdef" };
const k3Suite = JSON.parse(await readFile(new URL("../../examples/arithmetic-benchmarks/trine-kleene-k3-1.0.0.json", import.meta.url), "utf8"));

test("reference implementation reproduces every pinned fixture expected value", async () => {
  for (const item of suite.cases) assert.deepEqual(executeReferenceCase(item), item.expected, item.case_id);
  const run = await runReferenceSuite(suite);
  assert.equal(run.responses.length, suite.cases.length);
});

test("scores a fully correct pinned candidate response", () => {
  const candidate = {
    benchmark_id: suite.benchmark_id, benchmark_version: suite.version, model,
    track: "base_model",
    responses: suite.cases.map((item) => ({ case_id: item.case_id, output: item.expected }))
  };
  const result = evaluateArithmeticBenchmark(suite, candidate);
  assert.equal(result.accuracy, 1);
  assert.equal(result.passed_cases, suite.cases.length);
  assert.equal(result.failed_cases, 0);
});

test("scores incorrect and omitted answers as failures", () => {
  const candidate = {
    benchmark_id: suite.benchmark_id, benchmark_version: suite.version, model,
    track: "model_plus_arithmetic_tools",
    responses: [{ case_id: suite.cases[0].case_id, output: "0" }]
  };
  const result = evaluateArithmeticBenchmark(suite, candidate);
  assert.equal(result.passed_cases, 0);
  assert.equal(result.failed_cases, suite.cases.length);
  assert.equal(result.answered_cases, 1);
});

test("rejects missing or mutable model revision metadata", () => {
  const candidate = { benchmark_id: suite.benchmark_id, benchmark_version: suite.version, model: { model_id: "x", revision: "latest" }, track: "base_model", responses: [] };
  assert.throws(() => evaluateArithmeticBenchmark(suite, candidate), /candidate_metadata_or_track_invalid/);
});

test("rejects a mismatched benchmark version and unknown evaluation track", () => {
  const base = { benchmark_id: suite.benchmark_id, benchmark_version: "9.9.9", model, track: "base_model", responses: [] };
  assert.throws(() => evaluateArithmeticBenchmark(suite, base), /candidate_metadata_or_track_invalid/);
  assert.throws(() => evaluateArithmeticBenchmark(suite, { ...base, benchmark_version: suite.version, track: "unrestricted" }), /candidate_metadata_or_track_invalid/);
});

test("rejects duplicate and unknown candidate response IDs", () => {
  const response = { case_id: suite.cases[0].case_id, output: "0" };
  const base = { benchmark_id: suite.benchmark_id, benchmark_version: suite.version, model, track: "base_model" };
  assert.throws(() => evaluateArithmeticBenchmark(suite, { ...base, responses: [response, response] }), /candidate_response_has_unknown_duplicate_or_missing_case/);
  assert.throws(() => evaluateArithmeticBenchmark(suite, { ...base, responses: [{ case_id: "NOT-A-CASE", output: "0" }] }), /candidate_response_has_unknown_duplicate_or_missing_case/);
});

test("rejects duplicate suite case IDs", async () => {
  const duplicate = { ...suite, cases: [...suite.cases, suite.cases[0]] };
  await assert.rejects(runReferenceSuite(duplicate), /invalid_or_duplicate_case_id/);
});


test("TRINE/TRIKA Strong Kleene K3 reference reproduces all 30 truth-table cases", async () => {
  for (const item of k3Suite.cases) assert.deepEqual(executeReferenceCase(item), item.expected, item.case_id);
  const run = await runReferenceSuite(k3Suite);
  assert.equal(run.responses.length, 30);
});

test("K3 benchmark can score a pinned model candidate independently", () => {
  const candidate = {
    benchmark_id: k3Suite.benchmark_id, benchmark_version: k3Suite.version, model,
    track: "model_plus_independent_verifier",
    responses: k3Suite.cases.map((item) => ({ case_id: item.case_id, output: item.expected }))
  };
  const result = evaluateArithmeticBenchmark(k3Suite, candidate);
  assert.equal(result.accuracy, 1);
  assert.equal(result.passed_cases, 30);
});
