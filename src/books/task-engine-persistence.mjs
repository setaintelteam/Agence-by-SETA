import { existsSync, mkdirSync, readFileSync, renameSync, openSync, writeSync, closeSync, unlinkSync, lstatSync, readdirSync } from "node:fs";
import { basename, dirname, resolve, join } from "node:path";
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
function validateEnvelope(value, expectedGraphDigest, tasks) {
  if (!value || value.schema_version !== CHECKPOINT_VERSION || !value.payload || typeof value.payload !== "object") fail("Unsupported or malformed checkpoint");
  if (sha256(value.payload) !== value.payload_sha256) fail("Checkpoint digest mismatch", "CHECKPOINT_INTEGRITY_ERROR");
  if (value.payload.graph_sha256 !== expectedGraphDigest) fail("Checkpoint belongs to a different task graph", "CHECKPOINT_GRAPH_MISMATCH");
  if (!Array.isArray(value.payload.completed) || !Array.isArray(value.payload.idempotency)) fail("Checkpoint collections are malformed");
  const taskById = new Map(tasks.map((task) => [task?.task_id, task]));
  const taskIds = new Set(taskById.keys());
  const allowedIdempotencyKeys = new Set(tasks.map((task) => task?.idempotency_key));
  const completedIds = new Set();
  for (const record of value.payload.completed) {
    if (!record || typeof record !== "object" || typeof record.task_id !== "string"
      || !taskIds.has(record.task_id) || completedIds.has(record.task_id)
      || record.idempotency_key !== taskById.get(record.task_id)?.idempotency_key
      || record.status !== "REPLAYED_MATCH") {
      fail("Checkpoint contains an invalid, duplicate, unknown, or non-matching completed task");
    }
    completedIds.add(record.task_id);
  }
  const idempotencyKeys = new Set();
  for (const entry of value.payload.idempotency) {
    if (!Array.isArray(entry) || entry.length !== 2 || typeof entry[0] !== "string"
      || entry[0].length < 8 || entry[0].length > 200 || !allowedIdempotencyKeys.has(entry[0]) || idempotencyKeys.has(entry[0])
      || !entry[1] || typeof entry[1] !== "object"
      || typeof entry[1].fingerprint !== "string" || !/^[a-f0-9]{64}$/.test(entry[1].fingerprint)
      || !entry[1].replay || typeof entry[1].replay !== "object") {
      fail("Checkpoint contains a malformed or duplicate idempotency entry");
    }
    idempotencyKeys.add(entry[0]);
  }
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
  return validateEnvelope(parsed, graphDigest(tasks), tasks);
}


/**
 * Read-only inventory of checkpoint temp-file candidates.
 * Writer liveness cannot be established without a cross-process lock/lease;
 * callers must not automatically delete returned candidates.
 */
export function inspectTaskCheckpointTemps(checkpointPath) {
  const path = resolve(checkpointPath);
  const directory = dirname(path);
  const prefix = `${basename(path)}.`;
  let names;
  try {
    names = readdirSync(directory);
  } catch (error) {
    if (error?.code === "ENOENT") return [];
    throw error;
  }
  const candidates = [];
  for (const name of names) {
    if (!name.startsWith(prefix) || !name.endsWith(".tmp")) continue;
    const token = name.slice(prefix.length, -4);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(token)) continue;
    const candidatePath = join(directory, name);
    let stat;
    try {
      stat = lstatSync(candidatePath);
    } catch (error) {
      if (error?.code === "ENOENT") continue;
      throw error;
    }
    if (!stat.isFile() || stat.isSymbolicLink()) continue;
    candidates.push({
      path: candidatePath,
      size_bytes: stat.size,
      modified_at_ms: stat.mtimeMs,
      writer_liveness: "unknown"
    });
  }
  return candidates.sort((left, right) => left.path.localeCompare(right.path));
}

/**
 * Writes a same-directory temporary file and renames it into place.
 * This is an atomic-replacement strategy, not an fsync/power-loss durability guarantee.
 */
export function saveTaskCheckpoint(checkpointPath, payload, ioOverrides = {}) {
  const io = { openSync, writeSync, closeSync, renameSync, existsSync, unlinkSync, ...ioOverrides };
  const path = resolve(checkpointPath);
  const directory = dirname(path);
  mkdirSync(directory, { recursive: true });
  const temp = `${path}.${randomUUID()}.tmp`;
  const data = Buffer.from(JSON.stringify(envelope(payload)), "utf8");
  if (data.byteLength > MAX_CHECKPOINT_BYTES) fail("Checkpoint exceeds 8 MiB limit");
  let descriptor;
  try {
    descriptor = io.openSync(temp, "wx", 0o600);
    let offset = 0;
    while (offset < data.byteLength) {
      const written = io.writeSync(descriptor, data, offset, data.byteLength - offset, null);
      if (!Number.isInteger(written) || written <= 0) fail("Checkpoint write made no forward progress", "CHECKPOINT_WRITE_ERROR");
      offset += written;
    }
    io.closeSync(descriptor);
    descriptor = undefined;
    io.renameSync(temp, path);
  } finally {
    if (descriptor !== undefined) {
      try { io.closeSync(descriptor); } catch { /* Preserve the original write/close error. */ }
    }
    if (io.existsSync(temp)) io.unlinkSync(temp);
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
