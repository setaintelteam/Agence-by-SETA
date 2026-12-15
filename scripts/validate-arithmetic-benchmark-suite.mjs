import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { executeReferenceCase } from "../src/arithmetic/benchmark-runner.mjs";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/arithmetic-benchmark-suite/1.0.0.schema.json");
const fixture = readJson("../examples/arithmetic-benchmarks/core-integer-balanced-ternary-1.0.0.json");
const k3Fixture = readJson("../examples/arithmetic-benchmarks/trine-kleene-k3-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);
assert.equal(validate(k3Fixture), true, JSON.stringify(validate.errors));
assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
const ids = new Set();
for (const item of fixture.cases) {
  assert.equal(ids.has(item.case_id), false, `duplicate case: ${item.case_id}`);
  ids.add(item.case_id);
  assert.deepEqual(executeReferenceCase(item), item.expected, `reference mismatch: ${item.case_id}`);
}
const duplicate = structuredClone(fixture);
duplicate.cases.push(structuredClone(duplicate.cases[0]));
assert.equal(validate(duplicate), true, "schema permits IDs uniqueness only through semantic validation");
assert.notEqual(new Set(duplicate.cases.map((item) => item.case_id)).size, duplicate.cases.length);
for (const item of k3Fixture.cases) assert.deepEqual(executeReferenceCase(item), item.expected, `K3 reference mismatch: ${item.case_id}`);
console.log(`Validated ${fixture.cases.length} core arithmetic cases and ${k3Fixture.cases.length} K3 cases with exact reference outputs.`);
