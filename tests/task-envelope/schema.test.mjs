import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(
  readFileSync(new URL("../../schemas/task-envelope/1.0.0.schema.json", import.meta.url), "utf8")
);
const fixture = JSON.parse(
  readFileSync(new URL("../../examples/task-envelope/test-only-example.json", import.meta.url), "utf8")
);

const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);

test("Task Envelope schema declares JSON Schema Draft 2020-12", () => {
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
});

test("standard JSON Schema validator accepts the committed TEST_ONLY fixture", () => {
  assert.equal(validate(fixture), true, JSON.stringify(validate.errors, null, 2));
});

test("standard JSON Schema validator rejects missing required fields", () => {
  const invalid = { ...fixture };
  delete invalid.task_id;
  assert.equal(validate(invalid), false);
  assert.ok(validate.errors.some(error => error.keyword === "required" && error.params.missingProperty === "task_id"));
});

test("standard JSON Schema validator rejects malformed RFC 3339 date-time", () => {
  const invalid = { ...fixture, created_at: "2026-02-31T20:00:00-05:00" };
  assert.equal(validate(invalid), false);
  assert.ok(validate.errors.some(error => error.instancePath === "/created_at" && error.keyword === "format"));
});

test("standard JSON Schema validator rejects TEST_ONLY in live mode", () => {
  const invalid = { ...fixture, mode: "live" };
  assert.equal(validate(invalid), false);
  assert.ok(validate.errors.some(error => error.instancePath === "/mode"));
});

test("standard JSON Schema validator rejects additional top-level properties", () => {
  const invalid = { ...fixture, bypass_policy: true };
  assert.equal(validate(invalid), false);
  assert.ok(validate.errors.some(error => error.keyword === "additionalProperties"));
});

test("standard JSON Schema validator requires approval metadata for APPROVED", () => {
  const invalid = {
    ...fixture,
    authorization: { decision: "APPROVED", scope: ["docs.validate"] }
  };
  assert.equal(validate(invalid), false);
  assert.ok(validate.errors.some(error => error.keyword === "required"));
});
