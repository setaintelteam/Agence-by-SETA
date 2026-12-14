import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/continuity/continuity-record/1.0.0.schema.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
const valid = readJson("../examples/continuity/continuity-record-synthetic-valid-1.0.0.json");
const hiddenFailure = readJson("../examples/continuity/continuity-record-invalid-hidden-critical-failure-1.0.0.json");
const invalidDenominator = readJson("../examples/continuity/continuity-record-invalid-time-denominator-1.0.0.json");

function validateSemantics(record) {
  for (const fn of record.essential_functions) {
    assert.ok(fn.acceptable_seconds <= fn.eligible_seconds, `acceptable time exceeds eligible time for ${fn.function_id}`);
  }
  const hiddenCriticalFailure = record.essential_functions.some((fn) => fn.critical && fn.status !== "acceptable");
  assert.ok(!(hiddenCriticalFailure && record.overall_status === "acceptable"), "overall status cannot hide a critical-function failure");
}

assert.equal(validate(valid), true, JSON.stringify(validate.errors));
assert.doesNotThrow(() => validateSemantics(valid));
assert.equal(validate(hiddenFailure), true, "aggregate status is a semantic invariant");
assert.throws(() => validateSemantics(hiddenFailure), /cannot hide a critical-function failure/);
assert.equal(validate(invalidDenominator), true, "time numerator/denominator relationship is a semantic invariant");
assert.throws(() => validateSemantics(invalidDenominator), /acceptable time exceeds eligible time/);
console.log("Continuity record schema, time denominator and critical-function invariants passed.");
