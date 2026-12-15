import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolveProviderAdapterSchema, resolveProviderAdapterSchemas } from "../../src/provider-adapter/schema-registry.mjs";

const descriptor = JSON.parse(readFileSync(new URL("../../examples/provider-adapter/read-only-reference-adapter-1.0.0.json", import.meta.url), "utf8"));

test("registered input and output schema IDs resolve to exact committed files", () => {
  const result = resolveProviderAdapterSchemas(descriptor);
  assert.equal(result.valid, true);
  assert.equal(result.schemas.input.$id, descriptor.input_schema_id);
  assert.equal(result.schemas.output.$id, descriptor.output_schema_id);
});

test("unknown schema IDs fail closed", () => {
  const result = resolveProviderAdapterSchema("urn:seta:schemas:not-registered:9.9.9");
  assert.equal(result.valid, false);
  assert.equal(result.error.code, "SCHEMA_ID_NOT_REGISTERED");
});

test("descriptor cannot redirect a schema ID to an unregistered file", () => {
  const result = resolveProviderAdapterSchemas({ ...descriptor, input_schema_id: "../../outside.json" });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.role === "input" && error.code === "SCHEMA_ID_NOT_REGISTERED"));
});

test("schema registry rejects a descriptor with missing schema identifiers", () => {
  const result = resolveProviderAdapterSchemas({ ...descriptor, output_schema_id: null });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.role === "output" && error.code === "SCHEMA_ID_NOT_REGISTERED"));
});
