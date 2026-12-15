import { readFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { executeIntegerOperation, toBalancedTernary, fromBalancedTernary } from "./reference-engine.mjs";
import { k3Not, k3And, k3Or, k3Implies } from "./kleene-k3.mjs";

function deepEqual(left, right) {
  return isDeepStrictEqual(left, right);
}

function assertSuite(suite) {
  if (!suite || suite.schema_version !== "1.0.0" || typeof suite.benchmark_id !== "string"
    || typeof suite.version !== "string" || !Array.isArray(suite.cases) || suite.cases.length === 0) {
    throw new TypeError("invalid_benchmark_suite");
  }
  const ids = new Set();
  for (const item of suite.cases) {
    if (!item || typeof item.case_id !== "string" || ids.has(item.case_id)) throw new TypeError("invalid_or_duplicate_case_id");
    ids.add(item.case_id);
    if (!Array.isArray(item.input) || item.input.length < 1 || item.input.length > 2) throw new TypeError(`invalid_case_input_${item.case_id}`);
  }
}

function assertCandidate(candidate, suite) {
  if (!candidate || candidate.benchmark_id !== suite.benchmark_id || candidate.benchmark_version !== suite.version
    || !candidate.model || typeof candidate.model.model_id !== "string" || !candidate.model.model_id.trim()
    || typeof candidate.model.revision !== "string" || candidate.model.revision.length < 7
    || !["base_model", "model_plus_arithmetic_tools", "model_plus_independent_verifier"].includes(candidate.track)
    || !Array.isArray(candidate.responses)) {
    throw new TypeError("candidate_metadata_or_track_invalid");
  }
  const known = new Set(suite.cases.map((item) => item.case_id));
  const seen = new Set();
  for (const response of candidate.responses) {
    if (!response || !known.has(response.case_id) || seen.has(response.case_id) || !Object.hasOwn(response, "output")) {
      throw new TypeError("candidate_response_has_unknown_duplicate_or_missing_case");
    }
    seen.add(response.case_id);
  }
}

export function executeReferenceCase(item) {
  switch (item.operation) {
    case "add":
    case "subtract":
    case "multiply":
    case "divide":
      const result = executeIntegerOperation({ operation: item.operation, operands: item.input });
      return item.operation === "divide" ? result : result.result;
    case "to_balanced_ternary":
      return toBalancedTernary(item.input[0]);
    case "from_balanced_ternary":
      return fromBalancedTernary(item.input[0]);
    case "k3_not":
      return k3Not(item.input[0]);
    case "k3_and":
      return k3And(item.input[0], item.input[1]);
    case "k3_or":
      return k3Or(item.input[0], item.input[1]);
    case "k3_implies":
      return k3Implies(item.input[0], item.input[1]);
    default:
      throw new RangeError("unsupported_benchmark_operation");
  }
}

export function evaluateArithmeticBenchmark(suite, candidate) {
  assertSuite(suite);
  assertCandidate(candidate, suite);
  const responseById = new Map(candidate.responses.map((item) => [item.case_id, item.output]));
  const results = suite.cases.map((item) => {
    const actual = responseById.get(item.case_id);
    const correct = responseById.has(item.case_id) && deepEqual(actual, item.expected);
    return Object.freeze({ case_id: item.case_id, category: item.category, correct, expected: item.expected, actual: responseById.has(item.case_id) ? actual : null });
  });
  const passed = results.filter((item) => item.correct).length;
  return Object.freeze({
    result_version: "1.0.0",
    benchmark_id: suite.benchmark_id,
    benchmark_version: suite.version,
    model: Object.freeze({ ...candidate.model }),
    track: candidate.track,
    total_cases: results.length,
    answered_cases: candidate.responses.length,
    passed_cases: passed,
    failed_cases: results.length - passed,
    accuracy: passed / results.length,
    results
  });
}

export async function runReferenceSuite(suite) {
  assertSuite(suite);
  const responses = suite.cases.map((item) => ({ case_id: item.case_id, output: executeReferenceCase(item) }));
  return Object.freeze({ benchmark_id: suite.benchmark_id, benchmark_version: suite.version, responses });
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const suitePath = process.argv[2] ?? "examples/arithmetic-benchmarks/core-integer-balanced-ternary-1.0.0.json";
  const candidatePath = process.argv[3];
  try {
    const suite = JSON.parse(await readFile(suitePath, "utf8"));
    if (!candidatePath) {
      const reference = await runReferenceSuite(suite);
      console.log(JSON.stringify({ mode: "reference_conformance", ...reference }, null, 2));
    } else {
      const candidate = JSON.parse(await readFile(candidatePath, "utf8"));
      console.log(JSON.stringify(evaluateArithmeticBenchmark(suite, candidate), null, 2));
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
