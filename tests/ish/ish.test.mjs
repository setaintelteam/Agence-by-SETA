import test from "node:test";
import assert from "node:assert/strict";
import Ajv from "ajv";
import { readFileSync } from "node:fs";

const schema = JSON.parse(readFileSync(new URL("../../specs/ish/mod-menu-artifact-model-1.0.0.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../../examples/ish/profile-draft-example.json", import.meta.url), "utf8"));
const ajv = new Ajv({ allErrors: true, strict: false });
const validate = ajv.compile(schema);

test("ISH artifact schema accepts the synthetic draft profile fixture", () => {
  assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
});

test("ISH artifact schema rejects unknown envelope properties", () => {
  assert.equal(validate({ ...fixture, elevated: true }), false);
  assert.ok(validate.errors.some(error => error.keyword === "additionalProperties"));
});

test("ISH artifact schema rejects unsupported artifact types", () => {
  assert.equal(validate({ ...fixture, artifact_type: "ish.cheat-loader" }), false);
  assert.ok(validate.errors.some(error => error.keyword === "enum"));
});

test("ISH artifact schema requires explicit scope and provenance", () => {
  const { scope, provenance, ...incomplete } = fixture;
  assert.equal(validate(incomplete), false);
  assert.ok(validate.errors.some(error => error.keyword === "required"));
});

test("ISH artifact schema limits lifecycle to declared states", () => {
  assert.equal(validate({ ...fixture, lifecycle: "executing" }), false);
  assert.ok(validate.errors.some(error => error.keyword === "enum"));
});
