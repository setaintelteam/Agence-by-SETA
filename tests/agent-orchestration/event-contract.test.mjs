import test from "node:test";
import assert from "node:assert/strict";
import {validateRuntimeEvent,createValidatedAuditSink} from "../../src/agent-orchestration/event-contract.mjs";
test("accepts a known task event",()=>assert.equal(validateRuntimeEvent({type:"task.assigned",task_id:"t1",swarm_id:"engineering"}).valid,true));
test("rejects unknown event type",()=>assert.equal(validateRuntimeEvent({type:"custom.event",task_id:"t1"}).valid,false));
test("rejects credential-bearing fields",()=>assert.ok(validateRuntimeEvent({type:"provider.result",task_id:"t1",api_key:"secret"}).errors.includes("secret_material_forbidden_in_audit_event")));
test("rejects oversized strings and deeply nested data",()=>{assert.equal(validateRuntimeEvent({type:"task.assigned",task_id:"t",payload:"x".repeat(9000)}).valid,false);let value={};let cursor=value;for(let i=0;i<10;i++){cursor.next={};cursor=cursor.next;}assert.equal(validateRuntimeEvent({type:"task.assigned",task_id:"t",payload:value}).valid,false);});
test("validated sink refuses secret data before append",async()=>{let writes=0;const sink=createValidatedAuditSink({append:async()=>writes++});await assert.rejects(()=>sink.append({type:"task.assigned",task_id:"t",password:"x"}));assert.equal(writes,0);});
