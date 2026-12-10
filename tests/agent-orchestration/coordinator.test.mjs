import test from "node:test";
import assert from "node:assert/strict";
import { runAgentBatch } from "../../src/agent-orchestration/coordinator.mjs";
import { createFakeProvider } from "../../src/agent-orchestration/fake-provider.mjs";
import { createInMemoryAuditSink } from "../../src/agent-orchestration/audit-sink.mjs";

function task(id, swarm = "engineering", role = "planning-lead", extra = {}) {
  return {
    contract_version: "1.0.0", task_id: id, correlation_id: "corr-sprint-009",
    parent_task_id: null, agent_role: role, swarm_id: swarm,
    objective: `Complete bounded task ${id}`, acceptance_criteria: ["Return a result"],
    execution_mode: "simulation",
    budget: { max_model_calls: 5, max_tool_calls: 2, max_tokens: 2000 },
    delegation_depth: 0, delegation_limit: 3,
    requested_capabilities: ["read", "propose"], evidence_required: true,
    idempotency_key: `idem-${id}`, ...extra
  };
}
const checker = async ({ task: assigned }) => ({
  passed: true, checker_role: `${assigned.agent_role}-independent-checker`, evidence_valid: true
});

test("routes tasks across all four swarms and independently checks each result", async () => {
  const tasks = [
    task("g-1", "governance", "identity-trust-lead"),
    task("e-1", "engineering", "planning-lead"),
    task("v-1", "validation", "test-engineering-lead"),
    task("s-1", "systems", "trine-trika-lead")
  ];
  const audit = createInMemoryAuditSink();
  const result = await runAgentBatch({ tasks, provider: createFakeProvider(), checker, auditSink: audit });
  assert.equal(result.status, "completed");
  assert.equal(result.accepted, 4);
  assert.equal(result.results.every((item) => item.evidence_valid), true);
  assert.ok(audit.snapshot().some((event) => event.type === "batch.reconciled"));
});

test("rejects more than three tasks in one swarm", async () => {
  const tasks = ["a","b","c","d"].map((id) => task(id, "engineering"));
  await assert.rejects(
    runAgentBatch({ tasks, provider: createFakeProvider(), checker, auditSink: createInMemoryAuditSink() }),
    /swarm_concurrency_limit_exceeded/
  );
});

test("rejects duplicate task identifiers", async () => {
  const tasks = [task("same"), task("same", "systems")];
  await assert.rejects(
    runAgentBatch({ tasks, provider: createFakeProvider(), checker, auditSink: createInMemoryAuditSink() }),
    /duplicate_task_id/
  );
});

test("rejects duplicate idempotency keys", async () => {
  const tasks = [task("one"), task("two", "systems", "systems-lead", {idempotency_key:"idem-one"})];
  await assert.rejects(
    runAgentBatch({ tasks, provider: createFakeProvider(), checker, auditSink: createInMemoryAuditSink() }),
    /duplicate_idempotency_key/
  );
});

test("does not accept self-checking output", async () => {
  const result = await runAgentBatch({
    tasks: [task("self-check")], provider: createFakeProvider(),
    checker: async ({task: assigned}) => ({passed:true,checker_role:assigned.agent_role,evidence_valid:true}),
    auditSink: createInMemoryAuditSink()
  });
  assert.equal(result.status, "partial");
  assert.equal(result.accepted, 0);
});

test("records provider failure without pretending completion", async () => {
  const result = await runAgentBatch({
    tasks: [task("provider-failure")],
    provider: {run: async () => ({task_id:"provider-failure",status:"failed",error_code:"offline"})},
    checker, auditSink: createInMemoryAuditSink()
  });
  assert.equal(result.status, "blocked");
  assert.equal(result.failed, 1);
});

test("requires task, provider, checker, and audit contracts", async () => {
  await assert.rejects(runAgentBatch({tasks:[]}), /tasks_required/);
  await assert.rejects(runAgentBatch({tasks:[task("x")]}), /provider_run_required/);
});

test("rejects invalid concurrency settings", async () => {
  await assert.rejects(
    runAgentBatch({tasks:[task("x")],provider:createFakeProvider(),checker,auditSink:createInMemoryAuditSink(),maxConcurrentPerSwarm:4}),
    /max_concurrent_per_swarm_must_be_1_to_3/
  );
});

test("audit snapshot is detached from internal event list", async () => {
  const audit = createInMemoryAuditSink();
  await audit.append({type:"test.event",task_id:"audit-1"});
  const snapshot = audit.snapshot();
  snapshot.length = 0;
  assert.equal(audit.snapshot().length, 1);
});
