import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runTaskGraph } from "../src/books/task-engine.mjs";

const worksheet = JSON.parse(readFileSync(new URL("../examples/arithmetic-worksheets/engagement-rate-1.0.0.json", import.meta.url), "utf8"));
const provenance = { created_at: "2026-12-12T18:00:00-05:00", recorded_by: "Sprint 009 task-engine test" };
const bounds = { max_seconds: 5, max_steps: 100 };
const first = {
  task_id: "task-first",
  idempotency_key: "idempotency-first-001",
  depends_on: [],
  worksheet,
  inputs: { impressions: 1000, reactions: 80, comments: 10, shares: 10 },
  expected_output: { output_name: "engagement_rate", value: 10, unit: "percent", precision: 2 },
  resource_bounds: bounds,
  provenance
};
const second = {
  task_id: "task-second",
  idempotency_key: "idempotency-second-001",
  depends_on: ["task-first"],
  worksheet,
  inputs: { impressions: 100, reactions: { from_task: "task-first" }, comments: 0, shares: 0 },
  expected_output: { output_name: "engagement_rate", value: 10, unit: "percent", precision: 2 },
  resource_bounds: bounds,
  provenance
};

test("runs a dependency graph in deterministic topological order", () => {
  const result = runTaskGraph([second, first]);
  assert.equal(result.status, "completed");
  assert.deepEqual(result.results.map((item) => item.task_id), ["task-first", "task-second"]);
  assert.equal(result.results[1].replay.inputs.reactions, 10);
});

test("reuses an idempotent result for an identical request", () => {
  const store = new Map();
  runTaskGraph([first], { idempotencyStore: store });
  const result = runTaskGraph([first], { idempotencyStore: store });
  assert.equal(store.size, 1);
  assert.equal(result.results[0].status, "REPLAYED_MATCH");
});

test("rejects idempotency key reuse with changed task content", () => {
  const store = new Map();
  runTaskGraph([first], { idempotencyStore: store });
  const changed = { ...first, inputs: { ...first.inputs, reactions: 90 } };
  assert.throws(() => runTaskGraph([changed], { idempotencyStore: store }), (error) => error.code === "IDEMPOTENCY_CONFLICT");
});

test("rejects missing dependencies and dependency cycles", () => {
  assert.throws(() => runTaskGraph([{ ...first, depends_on: ["missing"] }]), /Unknown dependency/);
  assert.throws(() => runTaskGraph([
    { ...first, depends_on: ["task-second"] },
    { ...second, depends_on: ["task-first"] }
  ]), /cycle/);
});

test("cancels between tasks and returns remaining work", () => {
  let checks = 0;
  const result = runTaskGraph([first, { ...second, inputs: { impressions: 100, reactions: 10, comments: 0, shares: 0 }, expected_output: { output_name: "engagement_rate", value: 10, unit: "percent", precision: 2 } }], {
    isCancelled: () => checks++ > 0
  });
  assert.equal(result.status, "cancelled");
  assert.equal(result.completed_count, 1);
  assert.deepEqual(result.pending_task_ids, ["task-second"]);
});

test("rejects non-direct dependency references", () => {
  assert.throws(() => runTaskGraph([
    first,
    { ...second, depends_on: [], inputs: { impressions: 100, reactions: { from_task: "task-first" }, comments: 0, shares: 0 } }
  ]), /not a direct dependency/);
});
