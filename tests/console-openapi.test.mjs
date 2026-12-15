import test from "node:test";
import assert from "node:assert/strict";
import { validateConsoleOpenApiContract } from "../src/console/openapi-contract.mjs";

test("console OpenAPI contract parses, stays loopback-only, and resolves local schemas", async () => {
  const result = await validateConsoleOpenApiContract();
  assert.equal(result.valid, true, result.errors.join("; "));
  assert.equal(result.version, "3.1.0");
  assert.deepEqual(new Set(result.paths), new Set([
    "/", "/health", "/v1/services", "/v1/tasks", "/v1/tasks/{task_id}"
  ]));
  assert.ok(result.externalReferences.includes("../schemas/task-envelope/1.0.0.schema.json"));
});

test("console OpenAPI contract preserves the no-dispatch intake boundary", async () => {
  const result = await validateConsoleOpenApiContract();
  assert.equal(result.valid, true, result.errors.join("; "));
});
