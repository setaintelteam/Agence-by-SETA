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
const validate = ajv.compile(schema);

test("accepts the synthetic SCI assessment fixture", () => {
  assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
});

test("rejects source records without an authorization basis", () => {
  const copy = structuredClone(fixture);
  delete copy.sources[0].authorization_basis;
  assert.equal(validate(copy), false);
});

test("rejects unauthorized source classes", () => {
  const copy = structuredClone(fixture);
  copy.sources[0].source_class = "UNAUTHORIZED";
  assert.equal(validate(copy), false);
});

test("keeps confidence distinct from probability", () => {
  const copy = structuredClone(fixture);
  copy.confidence = 0.82;
  assert.equal(validate(copy), false);
  copy.confidence = "MODERATE";
  copy.probability = 1.4;
  assert.equal(validate(copy), false);
});

test("rejects an assessment with no alternatives or limitations fields", () => {
  const copy = structuredClone(fixture);
  delete copy.alternatives;
  assert.equal(validate(copy), false);
  const second = structuredClone(fixture);
  delete second.limitations;
  assert.equal(validate(second), false);
});

test("rejects unknown fields to reduce accidental data leakage", () => {
  const copy = structuredClone(fixture);
  copy.raw_access_token = "never-store-secrets";
  assert.equal(validate(copy), false);
});

test("requires synthetic status for the public synthetic fixture", () => {
  const copy = structuredClone(fixture);
  copy.record_status = "APPROVED_FOR_RELEASE";
  assert.equal(validate(copy), true);
  assert.equal(fixture.record_status, "SYNTHETIC_TEST");
});
