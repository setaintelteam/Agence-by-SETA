import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(readFileSync(new URL("../schemas/artifact-intelligence/artifact-observation.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/artifact-intelligence/observation-0001.json", import.meta.url), "utf8"));
const validate = new Ajv2020({ allErrors: true, strict: true }).compile(schema);

test("artifact observation fixture is valid", () => {
  assert.equal(validate(fixture), true);
});

test("observation must not claim verification without declared status", () => {
  assert.equal(validate({ ...fixture, review_status: "verified_by_ai" }), false);
});

test("observation confidence is bounded", () => {
  assert.equal(validate({ ...fixture, confidence_value: -0.1 }), false);
});
