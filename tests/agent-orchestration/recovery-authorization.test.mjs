import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createFileBackedSharedLedger } from "../../src/agent-orchestration/file-backed-ledger.mjs";
import { authorizeRecovery } from "../../src/agent-orchestration/recovery-authorization.mjs";

function task(id = "recover-me", extra = {}) {
  return { contract_version:"1.0.0", task_id:id, correlation_id:"recovery-test", parent_task_id:null,
    agent_role:"planner", swarm_id:"engineering", objective:"Review interrupted simulation task",
    acceptance_criteria:["checked result"], execution_mode:"simulation",
    budget:{max_model_calls:1,max_tool_calls:0,max_tokens:100}, delegation_depth:0, delegation_limit:0,
    requested_capabilities:["read","propose"], evidence_required:true, idempotency_key:"original-" + id, ...extra };
}
async function fixture() {
  const directory = await mkdtemp(join(tmpdir(), "seta-recovery-"));
  const ledger = createFileBackedSharedLedger({directory});
  await ledger.claim("original-recovery-key", "recover-me");
  await ledger.append({type:"task.assigned",task_id:"recover-me",swarm_id:"engineering"});
  const integrity = await ledger.verify();
  const approval = { approval_id:"approval-001", operator_id:"operator-001", task_id:"recover-me",
    decision:"resume", expected_head_hash:integrity.head_hash, reason:"Operator reviewed uncertainty",
    issued_at:new Date(Date.now()-1000).toISOString(), expires_at:new Date(Date.now()+60000).toISOString() };
  return {directory,ledger,approval};
}

test("records authenticated resume plan without dispatch authorization", async () => {
  const f=await fixture(); try {
    const result=await authorizeRecovery({...f,task:task(),verifyApproval:async()=>true});
    assert.equal(result.accepted,true); assert.equal(result.dispatch_authorized,false);
    assert.equal(result.plan.dispatch_authorized,false);
    assert.ok((await f.ledger.snapshot()).some((event)=>event.type==="recovery.approved"));
  } finally { await rm(f.directory,{recursive:true,force:true}); }
});
test("rejects invalid operator authentication", async () => {
  const f=await fixture(); try {
    const result=await authorizeRecovery({...f,task:task(),verifyApproval:async()=>false});
    assert.equal(result.reason,"operator_approval_not_authenticated");
  } finally { await rm(f.directory,{recursive:true,force:true}); }
});
test("rejects stale ledger review head", async () => {
  const f=await fixture(); try {
    await f.ledger.append({type:"unrelated.event"});
    const result=await authorizeRecovery({...f,task:task(),verifyApproval:async()=>true});
    assert.equal(result.reason,"ledger_head_changed_since_review");
  } finally { await rm(f.directory,{recursive:true,force:true}); }
});
test("rejects write-capable recovery task", async () => {
  const f=await fixture(); try {
    const result=await authorizeRecovery({...f,task:task("recover-me",{requested_capabilities:["read","write_branch"]}),verifyApproval:async()=>true});
    assert.equal(result.reason,"recovery_task_exceeds_safe_execution_scope");
  } finally { await rm(f.directory,{recursive:true,force:true}); }
});
test("rejects reuse of approval identifier", async () => {
  const f=await fixture(); try {
    await authorizeRecovery({...f,task:task(),verifyApproval:async()=>true});
    const result=await authorizeRecovery({...f,task:task(),verifyApproval:async()=>true});
    assert.equal(result.accepted,false);
  } finally { await rm(f.directory,{recursive:true,force:true}); }
});
test("supports authenticated abandon without a resume plan", async () => {
  const f=await fixture(); try {
    const approval={...f.approval,decision:"abandon",approval_id:"approval-abandon"};
    const result=await authorizeRecovery({...f,approval,task:task(),verifyApproval:async()=>true});
    assert.equal(result.decision,"abandon"); assert.equal(result.dispatch_authorized,false);
    assert.ok((await f.ledger.snapshot()).some((event)=>event.type==="recovery.abandoned"));
    assert.deepEqual((await f.ledger.recoveryReport()).interrupted, []);
  } finally { await rm(f.directory,{recursive:true,force:true}); }
});
