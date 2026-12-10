import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createFileBackedSharedLedger } from "../../src/agent-orchestration/file-backed-ledger.mjs";
import { runDistributedSwarm } from "../../src/agent-orchestration/distributed-executor.mjs";
import { createFakeProvider } from "../../src/agent-orchestration/fake-provider.mjs";
import { createInMemoryAuditSink } from "../../src/agent-orchestration/audit-sink.mjs";

async function sandbox(t) {
  const directory = await mkdtemp(join(tmpdir(), "seta-ledger-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return directory;
}
function task(id, swarm) {
  return {
    contract_version:"1.0.0", task_id:id, correlation_id:"wave003-e2e",
    parent_task_id:null, agent_role:"lead", swarm_id:swarm,
    objective:`Simulate ${id}`, acceptance_criteria:["Produce evidence-backed output"],
    execution_mode:"simulation", budget:{max_model_calls:3,max_tool_calls:0,max_tokens:1000},
    delegation_depth:0, delegation_limit:3, requested_capabilities:["read","propose"],
    evidence_required:true, idempotency_key:`wave003-${id}`
  };
}
const checker=async ({task:assigned})=>({passed:true,checker_role:"independent-validator",evidence_valid:true});

test("persists events and verifies the append-only hash chain across instances", async (t) => {
  const directory=await sandbox(t);
  const first=createFileBackedSharedLedger({directory});
  await first.append({type:"run.started",run_id:"r1"});
  const second=createFileBackedSharedLedger({directory});
  await second.append({type:"run.finished",run_id:"r1"});
  const snapshot=await first.snapshot();
  assert.deepEqual(snapshot.map((event)=>event.type),["run.started","run.finished"]);
  const verification=await second.verify();
  assert.equal(verification.valid,true);
  assert.equal(verification.event_count,2);
  assert.match(verification.head_hash,/^[a-f0-9]{64}$/);
});

test("serializes concurrent claims from independent ledger instances", async (t) => {
  const directory=await sandbox(t);
  const a=createFileBackedSharedLedger({directory});
  const b=createFileBackedSharedLedger({directory});
  const claims=await Promise.all([
    a.claim("one-key","task-a"),
    b.claim("one-key","task-b")
  ]);
  assert.equal(claims.filter((item)=>item.accepted).length,1);
  assert.equal(claims.filter((item)=>!item.accepted).length,1);
});

test("rejects repeated claims even after reopening the ledger", async (t) => {
  const directory=await sandbox(t);
  await createFileBackedSharedLedger({directory}).claim("persist-key","persist-task");
  const reopened=createFileBackedSharedLedger({directory});
  const duplicate=await reopened.claim("persist-key","persist-task");
  assert.equal(duplicate.accepted,false);
  assert.equal(duplicate.reason,"idempotency_already_claimed");
});

test("fails closed on a modified journal record", async (t) => {
  const directory=await sandbox(t);
  const ledger=createFileBackedSharedLedger({directory});
  await ledger.append({type:"audit.record",value:"original"});
  const raw=await readFile(ledger.filePath,"utf8");
  await writeFile(ledger.filePath,raw.replace("original","tampered"),"utf8");
  await assert.rejects(ledger.verify(),/journal_hash_chain_invalid/);
});

test("fails closed on a truncated final journal line", async (t) => {
  const directory=await sandbox(t);
  const ledger=createFileBackedSharedLedger({directory});
  await ledger.append({type:"audit.record"});
  await writeFile(ledger.filePath,(await readFile(ledger.filePath,"utf8")).trimEnd(),"utf8");
  await assert.rejects(ledger.snapshot(),/journal_trailing_partial_record/);
});

test("recovery report identifies interrupted assignments without auto-replay", async (t) => {
  const directory=await sandbox(t);
  const ledger=createFileBackedSharedLedger({directory});
  await ledger.append({type:"task.assigned",task_id:"lost-task",swarm_id:"engineering"});
  const report=await ledger.recoveryReport();
  assert.equal(report.interrupted[0].task_id,"lost-task");
  assert.equal(report.interrupted[0].recovery_action,"manual_review_required");
  assert.equal(report.automatic_replay,false);
});

test("runs a four-swarm fake-provider integration and persists reconciliation", async (t) => {
  const directory=await sandbox(t);
  const ledger=createFileBackedSharedLedger({directory});
  const tasks=[
    task("gov-1","governance"),task("eng-1","engineering"),
    task("val-1","validation"),task("sys-1","systems")
  ];
  const result=await runDistributedSwarm({
    tasks,provider:createFakeProvider(),checker,auditSink:createInMemoryAuditSink(),ledger
  });
  assert.equal(result.status,"completed");
  assert.equal(result.accepted,4);
  const events=await ledger.snapshot();
  assert.equal(events.filter((event)=>event.type==="task.result").length,4);
  assert.ok(events.some((event)=>event.type==="distributed_run.reconciled"));
  assert.equal((await ledger.verify()).valid,true);
});

test("does not classify a terminal task as interrupted", async (t) => {
  const directory=await sandbox(t);
  const ledger=createFileBackedSharedLedger({directory});
  await ledger.append({type:"task.assigned",task_id:"finished-task"});
  await ledger.append({type:"task.result",task_id:"finished-task",status:"completed"});
  const report=await ledger.recoveryReport();
  assert.equal(report.interrupted.length,0);
});
