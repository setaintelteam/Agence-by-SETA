import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const root = new URL("../", import.meta.url);
const readJson = (path) => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true, allowUnionTypes: true });
addFormats(ajv, { mode: "full" });

const rsuSchema = readJson("schemas/ralm/rsu/1.0.0.schema.json");
const parameterSchema = readJson("schemas/ralm/parameter-space/1.0.0.schema.json");
const rsuFixture = readJson("examples/ralm/rsu-observation-synthetic-1.0.0.json");
const parameterFixture = readJson("examples/ralm/parameter-space-trillion-concept-1.0.0.json");
const validateRsu = ajv.compile(rsuSchema);
const validateParameterSpace = ajv.compile(parameterSchema);
let failures = 0;

function expect(name, actual, expected, errors = []) {
  if (actual !== expected) {
    failures += 1;
    console.error("FAIL:", name, expected ? errors : "unexpectedly validated");
  } else {
    console.log("PASS:", name);
  }
}

expect("synthetic RSU observation fixture", validateRsu(rsuFixture), true, validateRsu.errors);
expect("reject RSU missing provenance", validateRsu((({ provenance, ...rest }) => rest)(rsuFixture)), false, validateRsu.errors);
expect("reject RSU confidence outside [0,1]", validateRsu({ ...rsuFixture, confidence: { value: 1.2, calibration: "uncalibrated" } }), false, validateRsu.errors);
expect("reject relation without object reference", validateRsu({ ...rsuFixture, kind: "relation", payload: { subject_id: "planet:p001", predicate: "has_property" } }), false, validateRsu.errors);
expect("reject unsupported processing permission", validateRsu({ ...rsuFixture, permissions: { ...rsuFixture.permissions, processing: ["execute-code"] } }), false, validateRsu.errors);

expect("trillion-position accounting fixture schema", validateParameterSpace(parameterFixture), true, validateParameterSpace.errors);
const counts = parameterFixture.counts;
const total = BigInt(counts.stored_trainable_parameters) + BigInt(counts.generated_value_positions) + BigInt(counts.dynamic_state_positions);
expect("addressable count equals disjoint category sum", total.toString() === counts.total_addressable_positions, true);
expect("active working set does not exceed addressable space", BigInt(counts.active_working_set_positions) <= BigInt(counts.total_addressable_positions), true);
expect("reject trained-weight equivalence claim", validateParameterSpace({ ...parameterFixture, independent_trained_weight_equivalence: true }), false, validateParameterSpace.errors);
expect("reject negative-style/noncanonical count", validateParameterSpace({ ...parameterFixture, counts: { ...counts, generated_value_positions: "-1" } }), false, validateParameterSpace.errors);

if (failures > 0) process.exit(1);
console.log("All RALM foundation schema and accounting checks passed.");
