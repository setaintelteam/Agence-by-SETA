import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { executeWorksheetReplay } from "../src/books/computation-replay.mjs";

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

const worksheet = readJson("../examples/arithmetic-worksheets/engagement-rate-1.0.0.json");
const executed = executeWorksheetReplay({
  run_id: "validator-replay-001",
  worksheet,
  inputs: { impressions: 1000, reactions: 80, comments: 10, shares: 10 },
  expected_output: { output_name: "engagement_rate", value: 10, unit: "percent", precision: 2 },
  resource_bounds: { max_seconds: 5, max_steps: 100 },
  provenance: { created_at: "2026-12-12T18:00:00-05:00", recorded_by: "computation replay validator" },
  limitations: ["Deterministic worksheet replay is not a formal proof."]
});
expect("accepts actual deterministic replay result", executed, true);
const mismatch = executeWorksheetReplay({
  run_id: "validator-replay-mismatch-001",
  worksheet,
  inputs: { impressions: 1000, reactions: 80, comments: 10, shares: 10 },
  expected_output: { output_name: "engagement_rate", value: 11, unit: "percent", precision: 2 },
  resource_bounds: { max_seconds: 5, max_steps: 100 },
  provenance: { created_at: "2026-12-12T18:00:00-05:00", recorded_by: "computation replay validator" },
  limitations: ["Mismatch fixture."]
});
expect("records replay mismatch without changing expected output", mismatch, true);
assert.equal(mismatch.status, "REPLAY_MISMATCH");
assert.equal(mismatch.actual_output.value, 10);
console.log("Computation replay schema and execution validation passed.");
