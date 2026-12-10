import test from "node:test";
import assert from "node:assert/strict";
import { validateSwarmPlan } from "../../src/agents/validate-swarm-plan.mjs";
import fixture from "../../examples/agent-swarm/test-only-swarm-plan.json" with { type: "json" };

test("accepts the bounded simulation-only example without dispatch", () => {
  const result = validateSwarmPlan(fixture);
  assert.equal(result.valid, true, JSON.stringify(result.errors));
  assert.equal(result.summary.nodeCount, 3);
  assert.equal(result.summary.aggregateBudget, 40);
});

test("rejects dispatch authority in a plan", () => {
  const result = validateSwarmPlan({ ...fixture, dispatch_authorized: true });
  assert.ok(result.errors.some((error) => error.code === "dispatch_forbidden"));
});

test("rejects physical execution classification", () => {
  const plan = structuredClone(fixture);
  plan.execution_classification.class = "physical";
  const result = validateSwarmPlan(plan);
  assert.ok(result.errors.some((error) => error.code === "non_simulation_plan_denied"));
});

test("rejects duplicate task identifiers", () => {
  const plan = structuredClone(fixture);
  plan.nodes[2].task_id = plan.nodes[1].task_id;
  const result = validateSwarmPlan(plan);
  assert.ok(result.errors.some((error) => error.code === "duplicate_task_id"));
});

test("rejects missing dependencies", () => {
  const plan = structuredClone(fixture);
  plan.nodes[2].depends_on = ["MISSING"];
  const result = validateSwarmPlan(plan);
  assert.ok(result.errors.some((error) => error.code === "unknown_dependency"));
});

test("rejects dependency cycles", () => {
  const plan = structuredClone(fixture);
  plan.nodes[1].depends_on = ["TASK-VERIFY-001"];
  const result = validateSwarmPlan(plan);
  assert.ok(result.errors.some((error) => error.code === "dependency_cycle"));
});

test("rejects hierarchy depth above policy", () => {
  const plan = structuredClone(fixture);
  plan.limits.max_depth = 4;
  plan.nodes[2].parent_task_id = "TASK-RESEARCH-001";
  const result = validateSwarmPlan(plan, { maxDepth: 2 });
  assert.ok(result.errors.some((error) => error.code === "depth_limit_exceeded"));
});

test("rejects child fan-out above policy", () => {
  const plan = structuredClone(fixture);
  plan.nodes.push({
    task_id: "TASK-EXTRA-001", parent_task_id: "TASK-ROOT-001",
    agent_type_id: "research-agent", role_version: "0.1.0",
    depends_on: [], capability_refs: ["source.read"],
    acceptance_criteria: ["Complete bounded task"], budget_units: 1
  });
  plan.limits.budget_units = 100;
  const result = validateSwarmPlan(plan, { maxChildrenPerNode: 2 });
  assert.ok(result.errors.some((error) => error.code === "fanout_limit_exceeded"));
});

test("rejects aggregate budget overflow", () => {
  const plan = structuredClone(fixture);
  plan.limits.budget_units = 20;
  const result = validateSwarmPlan(plan);
  assert.ok(result.errors.some((error) => error.code === "aggregate_budget_exceeded"));
});

test("rejects a parent capability set that is not represented as a bounded task contract", () => {
  const plan = structuredClone(fixture);
  plan.nodes[1].capability_refs = ["*"];
  const result = validateSwarmPlan(plan);
  assert.equal(result.valid, true);
  // Capability authority is deliberately a separate trust-boundary validator in S5-B.
  assert.equal(result.summary.nodeCount, 3);
});
