import { readFile } from "node:fs/promises";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { evaluateArithmeticBenchmark } from "../src/arithmetic/benchmark-runner.mjs";
import { assertCandidateRunWindow } from "../src/arithmetic/candidate-submission.mjs";

const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));
const candidatePath = process.argv[2];
const suitePath = process.argv[3] ?? "examples/arithmetic-benchmarks/core-integer-balanced-ternary-1.0.0.json";
if (!candidatePath) {
  console.error("Usage: node scripts/evaluate-arithmetic-candidate.mjs <candidate.json> [suite.json]");
  process.exitCode = 1;
} else {
  try {
    const schema = await readJson("schemas/arithmetic-benchmark-candidate/1.0.0.schema.json");
    const candidate = await readJson(candidatePath);
    const suite = await readJson(suitePath);
    const ajv = new Ajv2020({ allErrors: true, strict: true });
    addFormats(ajv);
    const validate = ajv.compile(schema);
    if (!validate(candidate)) throw new TypeError("candidate_schema_invalid: " + JSON.stringify(validate.errors));
    assertCandidateRunWindow(candidate);
    const report = evaluateArithmeticBenchmark(suite, candidate);
    console.log(JSON.stringify({ run: candidate.run, report }, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
