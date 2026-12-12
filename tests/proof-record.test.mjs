import test from "node:test";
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

test("accepts a conjecture without falsely promoting it to proof", () => {
  assert.equal(validate(fixture), true);
});

test("rejects PROVEN without formal system, accepted verifier and formal artifact", () => {
  assert.equal(validate({ ...fixture, status: "PROVEN", method: "formal_proof" }), false);
});

test("rejects simulation evidence as a formal proof", () => {
  const invalid = {
    ...fixture,
    status: "PROVEN",
    method: "simulation",
    formal_system: "Example Logic",
    verification: { verifier: "demo", version: "1.0", result: "accepted", verified_at: "2026-12-12T12:00:00Z" },
    evidence: [{ evidence_id: "sim-report-001", kind: "simulation_report", description: "Simulation only." }]
  };
  assert.equal(validate(invalid), false);
});

test("rejects DISPROVEN without counterexample evidence", () => {
  assert.equal(validate({ ...fixture, status: "DISPROVEN", method: "counterexample" }), false);
});

test("rejects unknown statuses and undeclared fields", () => {
  assert.equal(validate({ ...fixture, status: "CERTAIN" }), false);
  assert.equal(validate({ ...fixture, auto_publish: true }), false);
});

test("requires assumptions for conditional claims", () => {
  assert.equal(validate({ ...fixture, status: "CONDITIONAL", assumptions: [] }), false);
});
