import test from "node:test";
import assert from "node:assert/strict";
import {planAtlasWorkload} from "../../src/agent-orchestration/atlas-workload-planner.mjs";
const input=(extra={})=>({workload_id:"atlas-demo",device_class:"ios",target_fps:120,quality_profile:"ADQ_001",execution_mode:"simulation",physical_gpu_claim:false,...extra});
test("creates deterministic virtual allocation estimate",()=>{const a=planAtlasWorkload(input());const b=planAtlasWorkload(input());assert.deepEqual(a,b);assert.equal(a.plan.hardware_execution,false);assert.equal(a.plan.allocation.virtual_compute_units,400);});
test("rejects hardware execution claim",()=>assert.equal(planAtlasWorkload(input({physical_gpu_claim:true})).valid,false));
test("rejects non-simulation mode",()=>assert.equal(planAtlasWorkload(input({execution_mode:"live"})).valid,false));
test("rejects frame rate above supported planning ceiling",()=>assert.equal(planAtlasWorkload(input({target_fps:240})).valid,false));
test("rejects unknown device and quality",()=>assert.equal(planAtlasWorkload(input({device_class:"unknown"})).valid,false));
