import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = path => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../../schemas/provider-adapter/1.0.0.schema.json");
const descriptor = readJson("../../examples/provider-adapter/read-only-descriptor.json");
const invocation = readJson("../../examples/provider-adapter/read-only-invocation.json");
const result = readJson("../../examples/provider-adapter/simulation-result.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);

function assertSchemaValid(value) {
  assert.equal(validate(value), true, JSON.stringify(validate.errors, null, 2));
}
function assertSchemaInvalid(value) {
  assert.equal(validate(value), false);
}
function isReadOnlySafe(candidate) {
  return candidate.side_effect_class === "read_only" &&
    candidate.supported_modes.every(mode => mode === "simulation" || mode === "test");
}
function conforms(inv, desc) {
  return isReadOnlySafe(desc) &&
    desc.supported_operations.includes(inv.operation) &&
    desc.supported_modes.includes(inv.mode) &&
    desc.required_capabilities.every(cap => inv.granted_capabilities.includes(cap)) &&
    inv.adapter_id === desc.adapter_id &&
    inv.adapter_version === desc.adapter_version;
}

test("read-only descriptor conforms to schema and safe profile", () => {
  assertSchemaValid(descriptor);
  assert.equal(isReadOnlySafe(descriptor), true);
});

test("invocation fixture conforms to schema and descriptor", () => {
  assertSchemaValid(invocation);
  assert.equal(conforms(invocation, descriptor), true);
});

test("simulation result conforms to normalized result schema", () => {
  assertSchemaValid(result);
  assert.equal(result.mode_used, "simulation");
  assert.equal(result.outcome, "succeeded");
});

test("read-only profile rejects a descriptor that advertises live mode", () => {
  const unsafe = { ...descriptor, supported_modes: ["simulation", "live"] };
  assertSchemaValid(unsafe);
  assert.equal(isReadOnlySafe(unsafe), false);
});

test("read-only profile rejects a write-capable descriptor", () => {
  const unsafe = { ...descriptor, side_effect_class: "irreversible_write" };
  assertSchemaValid(unsafe);
  assert.equal(isReadOnlySafe(unsafe), false);
});

test("conformance rejects an undeclared operation", () => {
  const invalid = { ...invocation, operation: "directory.delete" };
  assertSchemaValid(invalid);
  assert.equal(conforms(invalid, descriptor), false);
});

test("conformance rejects a missing required capability", () => {
  const invalid = { ...invocation, granted_capabilities: [] };
  assertSchemaValid(invalid);
  assert.equal(conforms(invalid, descriptor), false);
});

test("conformance rejects live invocation against read-only descriptor", () => {
  const invalid = { ...invocation, mode: "live" };
  assertSchemaValid(invalid);
  assert.equal(conforms(invalid, descriptor), false);
});

test("conformance rejects adapter identity or version substitution", () => {
  const invalid = { ...invocation, adapter_id: "other.adapter" };
  assertSchemaValid(invalid);
  assert.equal(conforms(invalid, descriptor), false);
});

test("schema rejects unknown result outcome", () => {
  assertSchemaInvalid({ ...result, outcome: "maybe" });
});

test("schema rejects malformed result timestamp", () => {
  assertSchemaInvalid({ ...result, completed_at: "not-a-date" });
});

test("fixtures contain no provider secret fields", () => {
  const serialized = JSON.stringify([descriptor, invocation, result]).toLowerCase();
  for (const marker of ["api_key", "access_token", "client_secret", "password"]) {
    assert.equal(serialized.includes(marker), false, marker);
  }
});
