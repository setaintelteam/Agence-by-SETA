import { executeWorksheetReplay, sha256 } from "./computation-replay.mjs";

const TASK_ID = /^[a-z0-9][a-z0-9._-]{2,99}$/;
const MAX_TASKS = 256;

function fail(message, code = "INVALID_TASK_GRAPH") {
  const error = new Error(message);
  error.code = code;
  throw error;
}

function orderTasks(tasks) {
  if (!Array.isArray(tasks) || tasks.length < 1 || tasks.length > MAX_TASKS) fail("Task graph must contain 1 to 256 tasks");
  const byId = new Map();
  for (const task of tasks) {
    if (!task || typeof task !== "object" || !TASK_ID.test(task.task_id ?? "")) fail("Invalid task_id");
    if (byId.has(task.task_id)) fail(`Duplicate task_id: ${task.task_id}`);
    if (!Array.isArray(task.depends_on)) fail(`Task ${task.task_id} requires depends_on array`);
    byId.set(task.task_id, task);
  }
  const indegree = new Map([...byId.keys()].map((id) => [id, 0]));
  const dependents = new Map([...byId.keys()].map((id) => [id, []]));
  for (const task of tasks) {
    const seen = new Set();
    for (const dependency of task.depends_on) {
      if (!byId.has(dependency)) fail(`Unknown dependency ${dependency} for task ${task.task_id}`);
      if (seen.has(dependency)) fail(`Duplicate dependency ${dependency} for task ${task.task_id}`);
      if (dependency === task.task_id) fail(`Task ${task.task_id} cannot depend on itself`);
      seen.add(dependency);
      indegree.set(task.task_id, indegree.get(task.task_id) + 1);
      dependents.get(dependency).push(task.task_id);
    }
  }
  const ready = [...indegree].filter(([, count]) => count === 0).map(([id]) => id).sort();
  const ordered = [];
  while (ready.length) {
    const id = ready.shift();
    ordered.push(byId.get(id));
    for (const dependent of dependents.get(id).sort()) {
      indegree.set(dependent, indegree.get(dependent) - 1);
      if (indegree.get(dependent) === 0) {
        ready.push(dependent);
        ready.sort();
      }
    }
  }
  if (ordered.length !== tasks.length) fail("Task dependency cycle detected");
  return { ordered, byId };
}

function resolveInputs(task, results) {
  if (!task.inputs || typeof task.inputs !== "object" || Array.isArray(task.inputs)) fail(`Task ${task.task_id} inputs must be an object`);
  const resolved = {};
  for (const [name, value] of Object.entries(task.inputs)) {
    if (typeof value === "number") {
      resolved[name] = value;
      continue;
    }
    if (value && typeof value === "object" && !Array.isArray(value)
      && Object.keys(value).length === 1 && typeof value.from_task === "string") {
      if (!task.depends_on.includes(value.from_task)) fail(`Input ${name} references a task that is not a direct dependency`);
      const upstream = results.get(value.from_task);
      if (!upstream || upstream.status !== "REPLAYED_MATCH") fail(`Dependency ${value.from_task} has no successful output`, "DEPENDENCY_NOT_READY");
      resolved[name] = upstream.actual_output.value;
      continue;
    }
    fail(`Input ${name} must be a number or a direct dependency reference`);
  }
  return resolved;
}

/**
 * Runs a bounded, deterministic, single-process DAG of declarative worksheets.
 * The idempotency store is intentionally in-memory; it is not durable storage.
 */
export function runTaskGraph(tasks, options = {}) {
  const { ordered } = orderTasks(tasks);
  const idempotencyStore = options.idempotencyStore ?? new Map();
  if (!(idempotencyStore instanceof Map)) fail("idempotencyStore must be a Map");
  const cancelled = typeof options.isCancelled === "function" ? options.isCancelled : () => false;
  const results = new Map();
  const taskRecords = [];
  for (const task of ordered) {
    if (cancelled()) {
      return Object.freeze({
        status: "cancelled",
        deterministic: true,
        completed_count: taskRecords.length,
        results: taskRecords,
        pending_task_ids: ordered.filter((item) => !results.has(item.task_id)).map((item) => item.task_id)
      });
    }
    const inputs = resolveInputs(task, results);
    if (typeof task.idempotency_key !== "string" || task.idempotency_key.length < 8 || task.idempotency_key.length > 200) {
      fail(`Task ${task.task_id} requires an 8–200 character idempotency_key`);
    }
    const fingerprint = sha256({ worksheet: task.worksheet, inputs, expected_output: task.expected_output });
    const cached = idempotencyStore.get(task.idempotency_key);
    let replay;
    if (cached) {
      if (cached.fingerprint !== fingerprint) fail(`Idempotency conflict for ${task.task_id}`, "IDEMPOTENCY_CONFLICT");
      replay = cached.replay;
    } else {
      replay = executeWorksheetReplay({
        run_id: task.task_id,
        worksheet: task.worksheet,
        inputs,
        expected_output: task.expected_output,
        resource_bounds: task.resource_bounds,
        provenance: task.provenance,
        limitations: task.limitations ?? ["Executed by bounded local task graph; not a formal proof."]
      });
      idempotencyStore.set(task.idempotency_key, { fingerprint, replay });
    }
    const taskResult = Object.freeze({ task_id: task.task_id, idempotency_key: task.idempotency_key, status: replay.status, actual_output: replay.actual_output, replay });
    results.set(task.task_id, taskResult);
    taskRecords.push(taskResult);
    if (replay.status !== "REPLAYED_MATCH") {
      return Object.freeze({
        status: "replay_mismatch",
        deterministic: true,
        completed_count: taskRecords.length,
        results: taskRecords,
        pending_task_ids: ordered.filter((item) => !results.has(item.task_id)).map((item) => item.task_id)
      });
    }
  }
  return Object.freeze({ status: "completed", deterministic: true, completed_count: taskRecords.length, results: taskRecords, pending_task_ids: [] });
}
