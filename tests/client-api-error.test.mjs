import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(readFileSync(new URL("../schemas/client-api-error/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/client-api-error/api-error-synthetic-1.0.0.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);

test("synthetic API error fixture is valid", () => {
  assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
});

test("optional correlation and field errors may be omitted", () => {
  const { correlation_id, field_errors, ...minimal } = fixture;
  assert.equal(validate(minimal), true, JSON.stringify(validate.errors));
});

test("rejects missing required error code", () => {
  const value = { ...fixture };
  delete value.code;
  assert.equal(validate(value), false);
});

test("rejects unknown fields that could carry raw provider diagnostics", () => {
  assert.equal(validate({ ...fixture, provider_payload: { token: "synthetic-secret" } }), false);
  assert.equal(validate({ ...fixture, stack_trace: "synthetic stack" }), false);
});

test("rejects malformed codes and unbounded display messages", () => {
  assert.equal(validate({ ...fixture, code: "rate-limited" }), false);
  assert.equal(validate({ ...fixture, message: "x".repeat(501) }), false);
});

test("rejects unsafe correlation identifiers", () => {
  assert.equal(validate({ ...fixture, correlation_id: "member@email.example" }), false);
  assert.equal(validate({ ...fixture, correlation_id: "contains spaces" }), false);
});

test("rejects oversized field error collections and unknown field properties", () => {
  const fieldError = fixture.field_errors[0];
  assert.equal(validate({ ...fixture, field_errors: Array.from({ length: 51 }, () => fieldError) }), false);
  assert.equal(validate({ ...fixture, field_errors: [{ ...fieldError, debug: "raw" }] }), false);
});

test("rejects invalid field paths and oversized field messages", () => {
  const fieldError = fixture.field_errors[0];
  assert.equal(validate({ ...fixture, field_errors: [{ ...fieldError, field: "../secrets" }] }), false);
  assert.equal(validate({ ...fixture, field_errors: [{ ...fieldError, message: "x".repeat(241) }] }), false);
});
