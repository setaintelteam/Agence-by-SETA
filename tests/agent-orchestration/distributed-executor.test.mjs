import test from "node:test";
import assert from "node:assert/strict";
import { runDistributedSwarm, dispatchDelegatedTasks, evaluateCrossSwarmHandoff, resolveAgentDisagreement } from "../../src/agent-orchestration/distributed-executor.mjs";
import { createFakeProvider } from "../../src/agent-orchestration/fake-provider.mjs";
import { createInMemoryAuditSink } from "../../src/agent-orchestration/audit-sink.mjs";
import { createInMemorySharedLedger } from "../../src/agent-orchestration/shared-ledger.mjs";

function task(id, swarm = "engineering", role = "lead", extra = {}) {
  return {
    contract_version: "1.0.0", task_id: id, correlation_id: "corr-wave-002",
    parent_task_id: null, agent_role: role, swarm_id: swarm,
    objective: `Bounded task ${id}`, acceptance_criteria: ["Return a checked result"],
    execution_mode: "simulation", budget: { max_model_calls: 3, max_tool_calls: 0, max_tokens: 1000 },
    delegation_depth: 0, delegation_limit: 3, requested_capabilities: ["read", "propose"],
    evidence_required: true, idempotency_key: `idem-${id}`, ...extra
  };
}
const checker = async ({ task: assigned }) => ({ passed: true, checker_role: `${assigned.agent_role}-checker`, evidence_valid: true });
const deps = () => ({ provider: createFakeProvider(), checker, auditSink: createInMemoryAuditSink(), ledger: createInMemorySharedLedger() });

test("executes across four swarms with bounded parallelism and ledger evidence", async () => {
  const tasks = [task("g1","governance"),task("e1","engineering"),task("v1","validation"),task("s1","systems")];
  const d = deps();
  const result = await runDistributedSwarm({ tasks, ...d, maxConcurrentPerSwarm: 2 });
  assert.equal(result.status, "completed");
  assert.equal(result.accepted, 4);
  assert.ok(d.ledger.snapshot().some((event) => event.type === "distributed_run.reconciled"));
});

test("enforces the actual per-swarm concurrency ceiling", async () => {
  let active = 0, peak = 0;
  const provider = { run: async (item) => {
    active++; peak = Math.max(peak, active);
    await new Promise((resolve) => setTimeout(resolve, 8));
    active--;
    return { task_id:item.task_id, status:"completed", output_text:"ok", evidence_refs:["evidence"] };
  }};
  const tasks = ["a","b","c"].map((id) => task(id));
  const result = await runDistributedSwarm({ tasks, ...deps(), provider, maxConcurrentPerSwarm: 2 });
  assert.equal(result.status, "completed");
  assert.equal(peak, 2);
});

test("retries transient failures at most twice", async () => {
  let calls = 0;
  const provider = { run: async (item) => {
    calls++;
    if (calls < 3) throw new Error("transient");
    return { task_id:item.task_id, status:"completed", output_text:"recovered", evidence_refs:["evidence"] };
  }};
  const result = await runDistributedSwarm({ tasks:[task("retry")], ...deps(), provider, maxRetries:2 });
  assert.equal(result.accepted, 1);
  assert.equal(result.results[0].attempts, 3);
  assert.equal(calls, 3);
});

test("marks a task failed after retry budget is exhausted", async () => {
  const result = await runDistributedSwarm({ tasks:[task("fail")], ...deps(), provider:{run:async()=>{throw new Error("offline");}}, maxRetries:1 });
  assert.equal(result.status, "blocked");
  assert.equal(result.failed, 1);
});

test("times out a hung provider call and preserves failure visibility", async () => {
  const result = await runDistributedSwarm({ tasks:[task("timeout")], ...deps(), provider:{run:()=>new Promise(()=>{})}, maxRetries:0, timeoutMs:5 });
  assert.equal(result.status, "blocked");
  assert.equal(result.results[0].error_code, "task_timeout");
});

test("cancels pending tasks when external signal is aborted", async () => {
  const controller = new AbortController();
  controller.abort();
  const result = await runDistributedSwarm({ tasks:[task("cancel")], ...deps(), signal:controller.signal });
  assert.equal(result.status, "cancelled");
  assert.equal(result.cancelled, 1);
});

test("interrupts an in-flight provider that ignores its abort signal", async () => {
  const controller = new AbortController();
  const pending = runDistributedSwarm({ tasks:[task("cancel-live")], ...deps(), provider:{run:()=>new Promise(()=>{})}, signal:controller.signal, timeoutMs:5000 });
  setTimeout(() => controller.abort(), 5);
  const result = await pending;
  assert.equal(result.status, "cancelled");
  assert.equal(result.cancelled, 1);
});

test("rejects a previously claimed idempotency key instead of executing it again", async () => {
  const ledger = createInMemorySharedLedger();
  await ledger.claim("same-key", "same-task");
  let calls = 0;
  const result = await runDistributedSwarm({ tasks:[task("same-task","engineering","lead",{idempotency_key:"same-key"})], ...deps(), ledger, provider:{run:async()=>{calls++;return {task_id:"same-task",status:"completed",output_text:"duplicate",evidence_refs:["e"]};}} });
  assert.equal(result.status, "blocked");
  assert.equal(result.results[0].error_code, "idempotency_already_claimed");
  assert.equal(calls, 0);
});

test("rejects malformed task envelopes before claiming or dispatching", async () => {
  const invalid = task("invalid", "engineering", "lead", { acceptance_criteria: [] });
  await assert.rejects(runDistributedSwarm({ tasks:[invalid], ...deps() }), /task_invalid:invalid/);
});

test("rejects duplicate idempotency keys before dispatch", async () => {
  await assert.rejects(runDistributedSwarm({ tasks:[task("one"),task("two","systems","lead",{idempotency_key:"idem-one"})], ...deps() }), /duplicate_idempotency_key/);
});

test("validates and dispatches bounded cross-swarm child tasks", async () => {
  const parent = task("parent","engineering","lead");
  const child = task("child","validation","specialist",{parent_task_id:"parent",delegation_depth:1,delegation_limit:0});
  const handoff = evaluateCrossSwarmHandoff(parent,child);
  assert.equal(handoff.allowed,true);
  assert.equal(handoff.cross_swarm,true);
  const result = await dispatchDelegatedTasks({parent,children:[child],dispatch:async()=>({status:"completed"})});
  assert.equal(result.status,"completed");
  assert.equal(result.handoffs[0].to_swarm,"validation");
});

test("rejects delegated capability escalation", async () => {
  const parent = task("parent");
  const child = task("child","systems","specialist",{parent_task_id:"parent",delegation_depth:1,delegation_limit:0,requested_capabilities:["read","write_branch"]});
  const result = await dispatchDelegatedTasks({parent,children:[child],dispatch:async()=>({status:"completed"})});
  assert.equal(result.status,"blocked");
});

test("requires independent evidence-backed adjudication", async () => {
  const candidates = [
    {task_id:"dispute",agent_role:"planner",checker_role:"planner-checker",output_text:"A",evidence_refs:["a"]},
    {task_id:"dispute",agent_role:"analyst",checker_role:"analyst-checker",output_text:"B",evidence_refs:["b"]}
  ];
  const result = await resolveAgentDisagreement({taskId:"dispute",candidates,adjudicator:{role:"independent-arbiter",run:async()=>({task_id:"dispute",decision:"accept",rationale:"Evidence A is stronger",evidence_refs:["adjudication-source"]})}});
  assert.equal(result.status,"completed");
  assert.equal(result.adjudicator_role,"independent-arbiter");
});

test("does not accept an adjudicator who authored a candidate", async () => {
  const candidates = [{task_id:"d",agent_role:"arbiter",checker_role:"checker",output_text:"x",evidence_refs:["x"]},{task_id:"d",agent_role:"other",checker_role:"checker2",output_text:"y",evidence_refs:["y"]}];
  const result = await resolveAgentDisagreement({taskId:"d",candidates,adjudicator:{role:"arbiter",run:async()=>({})}});
  assert.equal(result.status,"blocked");
});
