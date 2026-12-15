import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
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

test("task intake contract cannot imply dispatch or execution", async () => {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const spec = JSON.parse(await readFile(resolve(root, "openapi/console-v1.openapi.json"), "utf8"));
  assert.match(spec.paths["/v1/tasks"].post.description, /never dispatch/);
  assert.equal(spec.components.schemas.TaskAcceptance.properties.execution_status.const, "NOT_DISPATCHED");
  assert.equal(spec.components.schemas.TaskAcceptance.properties.replayed.const, false);
});
