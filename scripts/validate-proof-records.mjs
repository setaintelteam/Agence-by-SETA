import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/proof-record/1.0.0.schema.json");
const fixture = readJson("../examples/proof-record/claim-prime-conjecture-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

function expect(name, value, shouldBeValid) {
  const valid = validate(value);
  assert.equal(valid, shouldBeValid, `${name}: ${JSON.stringify(validate.errors)}`);
  console.log(`PASS: ${name}`);
}

expect("accepts an explicitly unproven conjecture", fixture, true);
expect("rejects PROVEN without formal artifact and accepted verifier", {
  ...fixture, status: "PROVEN", method: "formal_proof"
}, false);
expect("rejects simulation mislabeled as PROVEN", {
  ...fixture, status: "PROVEN", method: "simulation",
  formal_system: "Example Logic",
  verification: { verifier: "demo", version: "1.0", result: "accepted", verified_at: "2026-12-12T12:00:00Z" },
  evidence: [{ evidence_id: "sim-report-001", kind: "simulation_report", description: "Simulation only." }]
}, false);
expect("rejects DISPROVEN without a counterexample", {
  ...fixture, status: "DISPROVEN", method: "counterexample"
}, false);
expect("rejects unknown status", { ...fixture, status: "CERTAIN" }, false);
expect("rejects undeclared fields", { ...fixture, auto_publish: true }, false);
console.log("Proof record schema validation passed.");
