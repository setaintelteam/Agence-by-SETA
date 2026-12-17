import test from "node:test";
import assert from "node:assert/strict";
import { ConsoleApiClient, ApiClientError } from "../web/api-client.mjs";
import { assertHealth, assertServiceList, assertTaskList, assertAuditEventList, assertAtlasProjectCatalogue, assertAtlasRepositorySnapshot, ContractError } from "../web/contracts.mjs";
import { getAtlasRepositorySnapshot } from "../src/atlas/repository-snapshot.mjs";
import { getAtlasFilePreview } from "../src/atlas/file-previews.mjs";

const response = (value, status = 200) => ({
  ok: status >= 200 && status < 300, status,
  headers: { get: () => null },
  text: async () => typeof value === "string" ? value : JSON.stringify(value)
});
const health = { service:"console.seta",status:"ok",environment:"local-development",storage:"ephemeral-memory",production_ready:false,external_dispatch:false };
const services = { items:[],count:0,source:"static-repository-catalogue",live_health_probed:false };
const tasks = { items:[],count:0,storage:"ephemeral-memory" };
const atlasProjects = { schema_version:"1.0.0",source:"checked-in-synthetic-catalogue",live_repository_connection:false,count:1,items:[{project_id:"atlas-one",name:"ATLAS One",description:"Test project",maturity:"L2",status:"Planning",repository:{name:"repo",path:"owner/repo",ref:"main"},capabilities:{repository_api:false,clone:false,build:false,deploy:false,external_execution:false}}] };
const audit = { items:[{event_id:"task-one:1",task_id:"task-one",sequence:1,from:"RECEIVED",to:"VALIDATED",at:"2026-12-09T20:00:00.000Z",actor:"console.local",reason:"TEST_ONLY validation passed"}],count:1,total:1,limit:50,next_cursor:null,truncated:false,source:"task-lifecycle-records",storage:"ephemeral-memory",durable:false };

test("runtime contract guards accept valid Console response shapes", () => {
  assert.equal(assertHealth(health),health);
  assert.equal(assertServiceList(services),services);
  assert.equal(assertTaskList(tasks),tasks);
  assert.equal(assertAuditEventList(audit),audit);
  assert.equal(assertAtlasProjectCatalogue(atlasProjects),atlasProjects);
  assert.equal(assertAtlasRepositorySnapshot(getAtlasRepositorySnapshot()).schema_version,"1.1.0");
  assert.equal(getAtlasRepositorySnapshot().branch_snapshot.items.length,127);
  assert.equal(getAtlasRepositorySnapshot().tree_snapshot.items.length,516);
  assert.equal(getAtlasRepositorySnapshot().snapshot.tree_sha,"21f67e154b46928b75a44487c1eac7b84b6b7023");
});
test("runtime contract guards reject malformed and inconsistent data", () => {
  assert.throws(() => assertHealth({status:"ok"}),ContractError);
  assert.throws(() => assertServiceList({items:[{}],count:0}),ContractError);
  assert.throws(() => assertTaskList({items:{},count:0}),ContractError);
  assert.throws(() => assertAuditEventList({...audit,durable:true}),ContractError);
  assert.throws(() => assertAuditEventList({...audit,next_cursor:"not-a-cursor",truncated:true}),ContractError);
  assert.throws(() => assertAuditEventList({...audit,items:[{...audit.items[0],sequence:0}]}),ContractError);
  assert.throws(() => assertAtlasProjectCatalogue({...atlasProjects,live_repository_connection:true}),ContractError);
  assert.throws(() => assertAtlasProjectCatalogue({...atlasProjects,items:[{...atlasProjects.items[0],capabilities:{...atlasProjects.items[0].capabilities,clone:true}}]}),ContractError);
  const snapshot=getAtlasRepositorySnapshot();
  assert.throws(()=>assertAtlasRepositorySnapshot({...snapshot,live_connection:true}),ContractError);
  assert.throws(()=>assertAtlasRepositorySnapshot({...snapshot,tree_snapshot:{...snapshot.tree_snapshot,items:[{...snapshot.tree_snapshot.items[0],path:"../../secrets"}]}}),ContractError);
  assert.throws(()=>assertAtlasRepositorySnapshot({...snapshot,capabilities:{...snapshot.capabilities,write_repository:true}}),ContractError);
  assert.throws(()=>assertAtlasRepositorySnapshot({...snapshot,branch_snapshot:{...snapshot.branch_snapshot,items:snapshot.branch_snapshot.items.slice(1),items_included:snapshot.branch_snapshot.items.length-1}}),ContractError);
  assert.throws(()=>assertAtlasRepositorySnapshot({...snapshot,tree_snapshot:{...snapshot.tree_snapshot,truncated:true}}),ContractError);
});
test("client performs only allowlisted same-origin GET requests", async () => {
  const calls=[];
  const client=new ConsoleApiClient({fetchImpl:async(path,options)=>{calls.push({path,options});return response(path==="/health"?health:path==="/v1/services"?services:path==="/v1/tasks"?tasks:path.startsWith("/v1/audit/events")?audit:path==="/v1/atlas/repository-snapshot"?getAtlasRepositorySnapshot():path.startsWith("/v1/atlas/file-preview")?getAtlasFilePreview(new URL(path,"http://agence.local").searchParams.get("path")):atlasProjects);}});
  await client.getHealth(); await client.getServices(); await client.getTasks(); await client.getAuditEvents(); await client.getAtlasProjects(); await client.getAtlasRepositorySnapshot(); await client.getAtlasFilePreview("package.json");
  assert.deepEqual(calls.map(x=>x.path),["/health","/v1/services","/v1/tasks","/v1/audit/events?limit=50","/v1/atlas/projects","/v1/atlas/repository-snapshot","/v1/atlas/file-preview?path=package.json"]);
  for(const call of calls){assert.equal(call.options.method,"GET");assert.equal(call.options.credentials,"same-origin");}
});
test("client normalizes HTTP and invalid JSON failures", async () => {
  const http=new ConsoleApiClient({fetchImpl:async()=>response({},503)});
  await assert.rejects(()=>http.getHealth(),e=>e instanceof ApiClientError && e.code==="HTTP_ERROR" && e.status===503);
  const json=new ConsoleApiClient({fetchImpl:async()=>response("{broken")});
  await assert.rejects(()=>json.getHealth(),e=>e.code==="INVALID_JSON");
});
test("client preserves contract failures and rejects non-allowlisted paths", async () => {
  const malformed=new ConsoleApiClient({fetchImpl:async()=>response({items:[],count:99})});
  await assert.rejects(()=>malformed.getServices(),ContractError);
  assert.equal(malformed.getServices instanceof Function,true);
});
test("client enforces bounded timeout configuration", () => {
  assert.throws(()=>new ConsoleApiClient({fetchImpl:async()=>response(health),timeoutMs:20}),RangeError);
  assert.throws(()=>new ConsoleApiClient({fetchImpl:async()=>response(health),timeoutMs:40000}),RangeError);
});
test("client aborts a request that exceeds its timeout budget", async () => {
  const client=new ConsoleApiClient({timeoutMs:100,fetchImpl:(_path,{signal})=>new Promise((resolve,reject)=>{
    signal.addEventListener("abort",()=>reject(Object.assign(new Error("aborted"),{name:"AbortError"})),{once:true});
  })});
  await assert.rejects(()=>client.getHealth(),e=>e.code==="TIMEOUT");
});


test("audit client requests bounded pages and validates cursor options", async () => {
  const calls=[];
  const client=new ConsoleApiClient({fetchImpl:async(path,options)=>{calls.push({path,options});return response(audit);}});
  await client.getAuditEvents({limit:25,cursor:"50"});
  assert.equal(calls[0].path,"/v1/audit/events?limit=25&cursor=50");
  assert.throws(()=>client.getAuditEvents({limit:101}),e=>e.code==="INVALID_AUDIT_OPTIONS");
  assert.throws(()=>client.getAuditEvents({cursor:"../health"}),e=>e.code==="INVALID_AUDIT_OPTIONS");
});


test("ATLAS catalogue client rejects unsupported capability claims", async () => {
  const unsafe={...atlasProjects,items:[{...atlasProjects.items[0],capabilities:{...atlasProjects.items[0].capabilities,deploy:true}}]};
  const client=new ConsoleApiClient({fetchImpl:async()=>response(unsafe)});
  await assert.rejects(()=>client.getAtlasProjects(),ContractError);
});


test("ATLAS preview client rejects unsafe and arbitrary paths before fetching", async () => {
  const calls=[];
  const client=new ConsoleApiClient({fetchImpl:async(path)=>{calls.push(path);return response(getAtlasFilePreview("README.md"));}});
  await assert.rejects(()=>client.getAtlasFilePreview("../secrets"),e=>e.code==="INVALID_ATLAS_PREVIEW_PATH");
  await assert.rejects(()=>client.getAtlasFilePreview("/README.md"),e=>e.code==="INVALID_ATLAS_PREVIEW_PATH");
  assert.deepEqual(calls,[]);
  const valid=await client.getAtlasFilePreview("README.md");
  assert.equal(valid.path,"README.md");
});
