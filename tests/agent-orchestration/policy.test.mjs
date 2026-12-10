import test from "node:test";
import assert from "node:assert/strict";
import { authorizeToolRequest, evaluateDelegation, evaluateFanout, reconcileSwarmResults, validateAgentTask } from "../../src/agent-orchestration/policy.mjs";

const root = () => ({
  contract_version: "1.0.0", task_id: "root-1", correlation_id: "corr-1",
  parent_task_id: null, agent_role: "planning-lead", swarm_id: "engineering",
  objective: "Decompose a bounded task", acceptance_criteria: ["Return a plan"],
  execution_mode: "simulation",
  budget: { max_model_calls: 20, max_tool_calls: 10, max_tokens: 12000 },
  delegation_depth: 0, delegation_limit: 3, requested_capabilities: ["read", "propose"],
  evidence_required: true, idempotency_key: "idem-root"
});
const child = (overrides = {}) => ({
  contract_version: "1.0.0", task_id: "child-1", correlation_id: "corr-1",
  parent_task_id: "root-1", agent_role: "dependency-planner", swarm_id: "engineering",
  objective: "Map dependencies", acceptance_criteria: ["List dependencies"],
  execution_mode: "simulation",
  budget: { max_model_calls: 5, max_tool_calls: 3, max_tokens: 3000 },
  delegation_depth: 1, delegation_limit: 3, requested_capabilities: ["read"],
  evidence_required: true, idempotency_key: "idem-child", ...overrides
});

test("accepts a well-formed bounded task", () => assert.equal(validateAgentTask(root()).valid, true));
test("rejects unknown swarm", () => assert.ok(validateAgentTask(root()).valid && !validateAgentTask({...root(), swarm_id:"unbounded"}).valid));
test("rejects live execution mode", () => assert.ok(validateAgentTask({...root(), execution_mode:"live"}).errors.includes("execution_mode_denied")));
test("requires evidence", () => assert.ok(validateAgentTask({...root(), evidence_required:false}).errors.includes("evidence_required")));
test("rejects excess delegation depth", () => assert.ok(validateAgentTask({...root(), delegation_depth:3}).errors.includes("delegation_depth_exceeded")));
test("allows child within parent scope and budget", () => assert.equal(evaluateDelegation(root(), child()).allowed, true));
test("rejects capability escalation", () => assert.equal(evaluateDelegation(root(), child({requested_capabilities:["read","write_branch"]})).reason, "capability_escalation"));
test("rejects budget escalation", () => assert.equal(evaluateDelegation(root(), child({budget:{max_model_calls:21,max_tool_calls:3,max_tokens:3000}})).reason, "budget_escalation"));
test("rejects parent reference mismatch", () => assert.equal(evaluateDelegation(root(), child({parent_task_id:"other"})).reason, "parent_reference_mismatch"));
test("rejects child mode change", () => assert.equal(evaluateDelegation(root(), child({execution_mode:"propose"})).reason, "execution_mode_mismatch"));
test("does not accept self-checking result", () => {
  const result = reconcileSwarmResults([{task_id:"t1",agent_role:"builder",checker_role:"builder",status:"completed",evidence_valid:true}], "builder");
  assert.equal(result.status, "partial");
});
test("accepts independently checked evidence-backed result", () => {
  const result = reconcileSwarmResults([{task_id:"t1",agent_role:"builder",checker_role:"reviewer",status:"completed",evidence_valid:true}], "reviewer");
  assert.equal(result.status, "completed");
});
test("preserves partial and failed results for review", () => {
  const result = reconcileSwarmResults([{task_id:"t1",status:"partial"},{task_id:"t2",status:"failed"}], "reviewer");
  assert.equal(result.status, "partial");
  assert.deepEqual(result.disputed, ["t1","t2"]);
});
test("blocks on refused or blocked results", () => {
  const result = reconcileSwarmResults([{task_id:"t1",status:"refused"}], "reviewer");
  assert.equal(result.status, "blocked");
});

test("enforces maximum three-child fanout", () => {
  const parent = root();
  const children = [child(), child({task_id:"child-2"}), child({task_id:"child-3"}), child({task_id:"child-4"})];
  assert.equal(evaluateFanout(parent, children).reason, "fanout_limit_exceeded");
});
test("accepts a bounded fanout of three unique child tasks", () => {
  const parent = root();
  const children = [child(), child({task_id:"child-2"}), child({task_id:"child-3"})];
  assert.equal(evaluateFanout(parent, children).allowed, true);
});
test("rejects cross-correlation delegation", () => {
  assert.equal(evaluateDelegation(root(), child({correlation_id:"other"})).reason, "correlation_mismatch");
});
test("allows scoped read and proposal requests", () => {
  assert.equal(authorizeToolRequest(root(), "read", "read").allowed, true);
  assert.equal(authorizeToolRequest(root(), "propose", "propose").allowed, true);
});
test("denies branch writes and all external side effects in Sprint 008", () => {
  const task = root();
  task.requested_capabilities = ["read", "propose", "write_branch"];
  assert.equal(authorizeToolRequest(task, "write_branch", "write_branch").reason, "side_effect_disabled_in_sprint_008");
  assert.equal(authorizeToolRequest(task, "read", "production_dispatch").allowed, false);
});
