import test from "node:test";
import assert from "node:assert/strict";
import { simulateScheduler } from "../../src/agents/simulate-scheduler.mjs";
const task = (task_id, depends_on = [], extra = {}) => ({ task_id, depends_on, budget_units: 2, execution_class: "simulation", ...extra });
test("orders ready tasks deterministically and respects dependencies", () => {
  const result = simulateScheduler([task("z", ["a"]), task("b"), task("a")]);
  assert.equal(result.valid, true);
  assert.deepEqual(result.schedule.map((x) => x.task_id), ["a", "b", "z"]);
});
test("rejects unknown dependencies and self-dependency", () => {
  const result = simulateScheduler([task("a", ["missing"]), task("b", ["b"])]);
  assert.ok(result.errors.some((x) => x.includes("unknown_dependency")));
  assert.ok(result.errors.includes("task_b_self_dependency"));
});
test("rejects dependency cycles", () => {
  const result = simulateScheduler([task("a", ["b"]), task("b", ["a"])]);
  assert.ok(result.errors.includes("dependency_cycle_detected"));
});
test("rejects aggregate budget overrun", () => {
  assert.ok(simulateScheduler([task("a"), task("b")], { maxBudgetUnits: 3 }).errors.includes("aggregate_budget_exceeded"));
});
test("rejects non-simulation execution classes", () => {
  assert.ok(simulateScheduler([task("a", [], { execution_class: "physical" })]).errors.includes("task_0_execution_class_not_simulation"));
});
test("rejects invalid deadlines and task limits", () => {
  assert.ok(simulateScheduler([task("a", [], { deadline_at: "not-a-date" })]).errors.includes("task_a_invalid_deadline"));
  assert.ok(simulateScheduler([task("a"), task("b")], { maxTasks: 1 }).errors.includes("task_list_missing_or_over_limit"));
});
test("does not authorize dispatch", () => {
  assert.equal(simulateScheduler([task("a")]).dispatch_authorized, false);
});
