import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const files = [
  "../schemas/runtime-event/1.0.0.schema.json",
  "../schemas/atlas-workload/1.0.0.schema.json",
  "../schemas/resource-governor/1.0.0.schema.json"
];
const schemas = await Promise.all(files.map(async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"))));
for (const schema of schemas) {
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
  assert.equal(schema.type, "object");
  assert.ok(schema.properties && typeof schema.properties === "object");
}
const atlas = schemas[1];
assert.equal(atlas.properties.execution_mode.const, "simulation");
assert.equal(atlas.properties.physical_gpu_claim.const, false);
const event = schemas[0];
assert.ok(event.required.includes("type"));
assert.ok(event.required.includes("task_id"));
process.stdout.write("Platform foundation schemas: 3 parsed; simulation and event invariants verified.\n");
