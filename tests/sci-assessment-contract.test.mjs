import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/sci-assessment/1.0.0.schema.json");
const fixture = readJson("../examples/sci/assessment-synthetic-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validateSchema = ajv.compile(schema);

function validateAssessment(value) {
  const errors = [];
  if (!validateSchema(value)) errors.push(...(validateSchema.errors ?? []));
  const sourceIds = new Set();
  for (const source of value.sources ?? []) {
    if (sourceIds.has(source.source_id)) errors.push({ message: "duplicate source ID" });
    sourceIds.add(source.source_id);
    if (value.record_status === "SYNTHETIC_TEST" &&
        (source.source_class !== "SYNTHETIC" || source.authorization_basis !== "SYNTHETIC_FIXTURE")) {
      errors.push({ message: "synthetic test records may only reference synthetic sources" });
    }
  }
  for (const judgment of value.judgments ?? []) {
    for (const ref of judgment.evidence_refs ?? []) {
      if (!sourceIds.has(ref)) errors.push({ message: "judgment references an unknown source" });
    }
  }
  return errors;
}

test("accepts the synthetic SCI assessment fixture", () => {
  assert.deepEqual(validateAssessment(fixture), []);
});

test("rejects source records without an authorization basis", () => {
  const copy = structuredClone(fixture);
  delete copy.sources[0].authorization_basis;
  assert.ok(validateAssessment(copy).length > 0);
});

test("rejects unauthorized source classes", () => {
  const copy = structuredClone(fixture);
  copy.sources[0].source_class = "UNAUTHORIZED";
  assert.ok(validateAssessment(copy).length > 0);
});

test("keeps confidence distinct from probability", () => {
  const copy = structuredClone(fixture);
  copy.confidence = 0.82;
  assert.ok(validateAssessment(copy).length > 0);
  copy.confidence = "MODERATE";
  copy.probability = 1.4;
  assert.ok(validateAssessment(copy).length > 0);
});

test("requires alternatives and limitations", () => {
  const copy = structuredClone(fixture);
  delete copy.alternatives;
  assert.ok(validateAssessment(copy).length > 0);
  const second = structuredClone(fixture);
  delete second.limitations;
  assert.ok(validateAssessment(second).length > 0);
});

test("rejects unknown fields that could carry secrets", () => {
  const copy = structuredClone(fixture);
  copy.raw_access_token = "never-store-secrets";
  assert.ok(validateAssessment(copy).length > 0);
});

test("requires synthetic sources for public synthetic test records", () => {
  const copy = structuredClone(fixture);
  copy.sources[0].source_class = "PUBLIC";
  copy.sources[0].authorization_basis = "PUBLIC_ACCESS";
  assert.ok(validateAssessment(copy).length > 0);
});

test("rejects judgments that cite missing evidence", () => {
  const copy = structuredClone(fixture);
  copy.judgments[0].evidence_refs = ["src-not-present"];
  assert.ok(validateAssessment(copy).length > 0);
});

test("rejects duplicate source identifiers", () => {
  const copy = structuredClone(fixture);
  copy.sources.push(structuredClone(copy.sources[0]));
  assert.ok(validateAssessment(copy).length > 0);
});
