import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(readFileSync(new URL("../schemas/artifact-intelligence/artifact-observation.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/artifact-intelligence/observation-0001.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);
let failures = 0;

function expect(name, value, shouldBeValid) {
  const valid = validate(value);
  if (valid !== shouldBeValid) {
    failures += 1;
    console.error("FAIL:", name, shouldBeValid ? validate.errors : "unexpectedly validated");
  } else {
    console.log("PASS:", name);
  }
}

expect("valid artifact observation fixture", fixture, true);
expect("reject unsupported schema version", { ...fixture, schema_version: "9.0.0" }, false);
expect("reject unknown evidence class", { ...fixture, evidence_class: "Q" }, false);
expect("reject confidence outside 0..1", { ...fixture, confidence_value: 1.5 }, false);
expect("reject physical measurement without positive length", { ...fixture, measurement: { value: -1, unit: "mm" } }, false);
expect("reject undeclared properties", { ...fixture, translated_text: "unverified claim" }, false);
expect("reject missing source region", Object.fromEntries(Object.entries(fixture).filter(([key]) => key !== "source_region")), false);

if (failures > 0) process.exit(1);
console.log("All Artifact Observation schema cases passed.");
