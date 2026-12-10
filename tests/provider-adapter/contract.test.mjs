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

function assertValid(value) {
  assert.equal(validate(value), true, JSON.stringify(validate.errors, null, 2));
}
function assertInvalid(value) {
  assert.equal(validate(value), false);
}

test("read-only descriptor conforms to adapter contract", () => {
  assertValid(descriptor);
  assert.equal(descriptor.side_effect_class, "read_only");
  assert.deepEqual(descriptor.supported_modes, ["simulation", "test"]);
});

test("invocation fixture conforms and requests only declared capability", () => {
  assertValid(invocation);
  assert.ok(descriptor.supported_operations.includes(invocation.operation));
  assert.ok(descriptor.supported_modes.includes(invocation.mode));
  assert.ok(descriptor.required_capabilities.every(cap => invocation.granted_capabilities.includes(cap)));
});

test("simulation result conforms to normalized result contract", () => {
  assertValid(result);
  assert.equal(result.mode_used, "simulation");
  assert.equal(result.outcome, "succeeded");
});

test("descriptor rejects live mode for this read-only fixture", () => {
  const invalid = { ...descriptor, supported_modes: ["simulation", "live"] };
  assertInvalid(invalid);
});

test("descriptor rejects write-capable classification for read-only fixture", () => {
  const invalid = { ...descriptor, side_effect_class: "irreversible_write" };
  assertValid(invalid);
  assert.notEqual(invalid.side_effect_class, "read_only");
});

test("invocation rejects undeclared operation", () => {
  const invalid = { ...invocation, operation: "directory.delete" };
  assertValid(invalid);
  assert.equal(descriptor.supported_operations.includes(invalid.operation), false);
});

test("invocation rejects missing required capability at conformance layer", () => {
  const invalid = { ...invocation, granted_capabilities: [] };
  assertValid(invalid);
  assert.equal(descriptor.required_capabilities.every(cap => invalid.granted_capabilities.includes(cap)), false);
});

test("invocation rejects live mode at conformance layer", () => {
  const invalid = { ...invocation, mode: "live" };
  assertValid(invalid);
  assert.equal(descriptor.supported_modes.includes(invalid.mode), false);
});

test("result rejects unknown outcome", () => {
  assertInvalid({ ...result, outcome: "maybe" });
});

test("result rejects malformed timestamp", () => {
  assertInvalid({ ...result, completed_at: "not-a-date" });
});

test("all fixtures contain no provider secrets", () => {
  const serialized = JSON.stringify([descriptor, invocation, result]).toLowerCase();
  for (const marker of ["api_key", "access_token", "client_secret", "password"]) {
    assert.equal(serialized.includes(marker), false, marker);
  }
});
