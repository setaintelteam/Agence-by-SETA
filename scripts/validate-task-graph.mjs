import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { runTaskGraph } from "../src/books/task-engine.mjs";
import { runTaskGraphPersistent } from "../src/books/task-engine-persistence.mjs";

const readJson = (url) => JSON.parse(readFileSync(new URL(url, import.meta.url), "utf8"));
const schema = readJson("../schemas/task-graph/1.0.0.schema.json");
const checkpointSchema = readJson("../schemas/task-checkpoint/1.0.0.schema.json");
const fixture = readJson("../examples/task-graph/engagement-workflow-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true }); addFormats(ajv);
const validate = ajv.compile(schema);
const validateCheckpoint = ajv.compile(checkpointSchema);
assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
const executed = runTaskGraph(fixture.tasks);
assert.equal(executed.status, "completed");
assert.equal(executed.completed_count, 2);
assert.equal(executed.results[1].replay.inputs.reactions, 10);
const dir = mkdtempSync(join(tmpdir(), "agence-task-graph-"));
try {
  const path = join(dir, "checkpoint.json");
  const persistent = runTaskGraphPersistent(fixture.tasks, { checkpointPath: path });
  assert.equal(persistent.status, "completed");
  const checkpoint = JSON.parse(readFileSync(path, "utf8"));
  assert.equal(validateCheckpoint(checkpoint), true, JSON.stringify(validateCheckpoint.errors));
  assert.equal(runTaskGraphPersistent(fixture.tasks, { checkpointPath: path }).completed_count, 2);
  const invalidCheckpoint = structuredClone(checkpoint);
  invalidCheckpoint.payload.completed[0].status = "REPLAY_MISMATCH";
  assert.equal(validateCheckpoint(invalidCheckpoint), false);
} finally { rmSync(dir, { recursive: true, force: true }); }
assert.equal(validate({ ...fixture, tasks: [] }), false);
assert.equal(validate({ ...fixture, unsafe: true }), false);
console.log("Task graph schema, deterministic execution and local checkpoint recovery validation passed.");
