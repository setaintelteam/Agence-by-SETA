import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

function load(path) {
  return JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
}
const schemaV1 = load("../../schemas/task-envelope/1.0.0.schema.json");
const fixtureV1 = load("../../examples/task-envelope/test-only-example.json");
const schemaV11 = load("../../schemas/task-envelope/1.1.0.schema.json");
const fixtureV11 = load("../../examples/task-envelope/test-only-v1.1-example.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validateV1 = ajv.compile(schemaV1);
const validateV11 = ajv.compile(schemaV11);

test("both envelope schemas declare JSON Schema Draft 2020-12", () => {
  assert.equal(schemaV1.$schema, "https://json-schema.org/draft/2020-12/schema");
  assert.equal(schemaV11.$schema, "https://json-schema.org/draft/2020-12/schema");
});

test("v1.0.0 schema accepts its unchanged legacy fixture", () => {
  assert.equal(validateV1(fixtureV1), true, JSON.stringify(validateV1.errors, null, 2));
});

test("v1.1.0 schema accepts explicitly classified fixture", () => {
  assert.equal(validateV11(fixtureV11), true, JSON.stringify(validateV11.errors, null, 2));
});

test("v1.1.0 schema requires execution classification", () => {
  const invalid = { ...fixtureV11 };
  delete invalid.execution_classification;
  assert.equal(validateV11(invalid), false);
  assert.ok(validateV11.errors.some((error) => error.keyword === "required"));
});

test("v1.1.0 schema rejects physical class without evidence reference", () => {
  const invalid = {
    ...fixtureV11,
    execution_classification: { classification_version: "1.0.0", execution_class: "physical" }
  };
  assert.equal(validateV11(invalid), false);
});

test("v1.1.0 schema rejects unknown execution class values", () => {
  const invalid = {
    ...fixtureV11,
    execution_classification: { classification_version: "1.0.0", execution_class: "gpu" }
  };
  assert.equal(validateV11(invalid), false);
});

test("v1.0.0 schema rejects malformed RFC 3339 date-time", () => {
  const invalid = { ...fixtureV1, created_at: "not-a-date" };
  assert.equal(validateV1(invalid), false);
  assert.ok(validateV1.errors.some((error) => error.instancePath === "/created_at" && error.keyword === "format"));
});

test("v1.0.0 schema rejects TEST_ONLY in live mode", () => {
  const invalid = { ...fixtureV1, mode: "live" };
  assert.equal(validateV1(invalid), false);
  assert.ok(validateV1.errors.some((error) => error.instancePath === "/mode"));
});

test("v1.0.0 schema rejects additional top-level properties", () => {
  const invalid = { ...fixtureV1, bypass_policy: true };
  assert.equal(validateV1(invalid), false);
  assert.ok(validateV1.errors.some((error) => error.keyword === "additionalProperties"));
});

test("both versions require approval metadata for APPROVED", () => {
  const invalidV1 = { ...fixtureV1, authorization: { decision: "APPROVED", scope: ["docs.validate"] } };
  const invalidV11 = { ...fixtureV11, authorization: { decision: "APPROVED", scope: ["docs.validate"] } };
  assert.equal(validateV1(invalidV1), false);
  assert.equal(validateV11(invalidV11), false);
});
