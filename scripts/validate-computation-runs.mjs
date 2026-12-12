import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/computation-run/1.0.0.schema.json");
const fixture = readJson("../examples/computation-run/worksheet-percent-replay-001.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

function expect(name, value, expected) {
  const actual = validate(value);
  assert.equal(actual, expected, `${name}: ${JSON.stringify(validate.errors)}`);
  console.log(`PASS: ${name}`);
}

expect("accepts recorded bounded computation fixture", fixture, true);
expect("rejects unsupported status", { ...fixture, status: "PROVEN" }, false);
expect("rejects replay match without deterministic engine", {
  ...fixture, status: "REPLAYED_MATCH",
  engine: { ...fixture.engine, deterministic: false }
}, false);
expect("rejects mismatch without recorded limitation", {
  ...fixture, status: "REPLAY_MISMATCH", limitations: []
}, false);
expect("rejects invalid workload version", {
  ...fixture, workload: { ...fixture.workload, version: "latest" }
}, false);
expect("rejects malformed source digest", {
  ...fixture, workload: { ...fixture.workload, source_sha256: "not-a-digest" }
}, false);
expect("rejects undeclared top-level fields", { ...fixture, proof: true }, false);
console.log("Computation replay record schema validation passed.");
