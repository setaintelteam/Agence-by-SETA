import test from "node:test";
import assert from "node:assert/strict";
import { ConsoleApiClient, ApiClientError } from "../web/api-client.mjs";
import { assertAtlasProject, assertAtlasProjectList, assertAtlasProjectDetail, ContractError } from "../web/contracts.mjs";

const project={id:"atlas-demo-01",name:"ATLAS Demo",description:"Synthetic record.",owner:"test-owner",workspace:"engineering",tags:["atlas"],status:"planned",created_at:"2026-12-16T00:00:00.000Z",updated_at:"2026-12-16T00:00:00.000Z",revision:1};
const list={items:[project],count:1,truncated:false,storage:"ephemeral-memory",durable:false,source:"atlas-project-registry"};
const detail={project,storage:"ephemeral-memory",durable:false,source:"atlas-project-registry"};
const response=value=>({ok:true,status:200,headers:{get:()=>null},text:async()=>JSON.stringify(value)});

test("ATLAS runtime contracts accept local project records and reject malformed records",()=>{
  assert.equal(assertAtlasProject(project),project);
  assert.equal(assertAtlasProjectList(list),list);
  assert.equal(assertAtlasProjectDetail(detail),detail);
  assert.throws(()=>assertAtlasProject({...project,id:"../bad"}),ContractError);
  assert.throws(()=>assertAtlasProjectList({...list,durable:true}),ContractError);
  assert.throws(()=>assertAtlasProjectDetail({...detail,storage:"database"}),ContractError);
});

test("browser client exposes only bounded read-only ATLAS requests",async()=>{
  const calls=[];
  const client=new ConsoleApiClient({fetchImpl:async(path,options)=>{
    calls.push({path,options});
    return response(path.includes("?")?list:detail);
  }});
  await client.getAtlasProjects({workspace:"engineering",limit:25});
  await client.getAtlasProject("atlas-demo-01");
  assert.equal(calls[0].path,"/v1/atlas/projects?limit=25&workspace=engineering");
  assert.equal(calls[1].path,"/v1/atlas/projects/atlas-demo-01");
  assert.ok(calls.every(call=>call.options.method==="GET"));
  assert.throws(()=>client.getAtlasProjects({limit:501}),error=>error instanceof ApiClientError && error.code==="INVALID_PROJECT_OPTIONS");
  assert.throws(()=>client.getAtlasProject("../secret"),error=>error instanceof ApiClientError && error.code==="INVALID_PROJECT_ID");
});
