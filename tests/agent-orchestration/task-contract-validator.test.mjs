import test from "node:test";
import assert from "node:assert/strict";
import {validateTaskEnvelope,normalizeTaskEnvelope} from "../../src/agent-orchestration/task-contract-validator.mjs";
const task=(extra={})=>({contract_version:"1.0.0",task_id:"t1",correlation_id:"c1",parent_task_id:null,agent_role:"planner",swarm_id:"engineering",objective:"Validate envelope",acceptance_criteria:["valid"],execution_mode:"simulation",budget:{max_model_calls:1,max_tool_calls:0,max_tokens:100},delegation_depth:0,delegation_limit:0,requested_capabilities:["read"],evidence_required:true,idempotency_key:"idem-t1",...extra});
test("accepts task without optional domain metadata",()=>assert.equal(validateTaskEnvelope(task()).valid,true));
test("accepts task with versioned TRINE and TRIKA metadata",()=>assert.equal(validateTaskEnvelope(task({domain_metadata:{trine:{version:"1.0.0",encoding:"balanced-ternary",digits:"+0-"},trika:{version:"1.0.0",law:"purity",visibility:"int"}}})).valid,true));
test("rejects malformed domain metadata at task boundary",()=>assert.equal(validateTaskEnvelope(task({domain_metadata:{trine:{version:"9",digits:"xyz"}}})).valid,false));
test("normalizes domain metadata without changing task identity",()=>{const result=normalizeTaskEnvelope(task({domain_metadata:{trine:{version:"1.0.0",encoding:"balanced-ternary",digits:"-0+"}}}));assert.equal(result.task_id,"t1");assert.deepEqual(result.domain_metadata.trine.digits,"-0+");});
test("throws on invalid envelope normalization",()=>assert.throws(()=>normalizeTaskEnvelope({})));
