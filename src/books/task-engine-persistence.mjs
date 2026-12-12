import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync, unlinkSync, lstatSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { sha256 } from "./computation-replay.mjs";
import { runTaskGraph } from "./task-engine.mjs";

const CHECKPOINT_VERSION = "1.0.0";
const MAX_CHECKPOINT_BYTES = 8 * 1024 * 1024;

function fail(message, code = "INVALID_CHECKPOINT") {
  const error = new Error(message); error.code = code; throw error;
}
function graphDigest(tasks) { return sha256(tasks); }
function envelope(payload) { return { schema_version: CHECKPOINT_VERSION, payload, payload_sha256: sha256(payload) }; }
function validateEnvelope(value, expectedGraphDigest) {
  if (!value || value.schema_version !== CHECKPOINT_VERSION || !value.payload || typeof value.payload !== "object") fail("Unsupported or malformed checkpoint");
  if (sha256(value.payload) !== value.payload_sha256) fail("Checkpoint digest mismatch", "CHECKPOINT_INTEGRITY_ERROR");
  if (value.payload.graph_sha256 !== expectedGraphDigest) fail("Checkpoint belongs to a different task graph", "CHECKPOINT_GRAPH_MISMATCH");
  if (!Array.isArray(value.payload.completed) || !Array.isArray(value.payload.idempotency)) fail("Checkpoint collections are malformed");
  return value.payload;
}

/** Local single-writer checkpoint store. Atomic rename protects against partial-file replacement. */
export function loadTaskCheckpoint(checkpointPath, tasks) {
  const path = resolve(checkpointPath);
  if (!existsSync(path)) return { completed: [], idempotency: [], graph_sha256: graphDigest(tasks) };
  const stat = lstatSync(path);
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size > MAX_CHECKPOINT_BYTES) fail("Checkpoint must be a regular file within the 8 MiB limit");
  let parsed;
  try { parsed = JSON.parse(readFileSync(path, "utf8")); } catch { fail("Checkpoint is not valid JSON"); }
  return validateEnvelope(parsed, graphDigest(tasks));
}

export function saveTaskCheckpoint(checkpointPath, payload) {
  const path = resolve(checkpointPath);
  const directory = dirname(path);
  mkdirSync(directory, { recursive: true });
  const temp = `${path}.${randomUUID()}.tmp`;
  const data = JSON.stringify(envelope(payload));
  if (Buffer.byteLength(data, "utf8") > MAX_CHECKPOINT_BYTES) fail("Checkpoint exceeds 8 MiB limit");
  try {
    writeFileSync(temp, data, { encoding: "utf8", mode: 0o600, flag: "wx" });
    renameSync(temp, path);
  } finally {
    if (existsSync(temp)) unlinkSync(temp);
  }
}

export function runTaskGraphPersistent(tasks, options = {}) {
  if (typeof options.checkpointPath !== "string" || options.checkpointPath.length === 0) fail("checkpointPath is required");
  const checkpointPath = resolve(options.checkpointPath);
  const payload = loadTaskCheckpoint(checkpointPath, tasks);
  const completedResults = new Map(payload.completed.map((record) => [record.task_id, record]));
  const idempotencyStore = new Map(payload.idempotency.map(([key, value]) => [key, value]));
  const persist = () => saveTaskCheckpoint(checkpointPath, {
    graph_sha256: graphDigest(tasks),
    completed: [...completedResults.values()],
    idempotency: [...idempotencyStore.entries()]
  });
  const result = runTaskGraph(tasks, {
    ...options, checkpointPath: undefined, completedResults, idempotencyStore,
    onTaskComplete(record) {
      completedResults.set(record.task_id, record);
      persist();
      options.onTaskComplete?.(record);
    }
  });
  persist();
  return result;
}
