import test from "node:test";
import assert from "node:assert/strict";
import { createConsoleServer } from "../src/console/server.mjs";
import { InMemoryAtlasProjectRegistry } from "../src/atlas/project-registry.mjs";

async function start(server) {
  await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve);});
  return server.address().port;
}
async function stop(server) {
  if (!server.listening) return;
  await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
}
function sample(id="atlas-demo-01",overrides={}) {
  return {id,name:"ATLAS Demo",description:"Synthetic project record for API tests.",owner:"test-owner",workspace:"engineering",tags:["atlas","synthetic"],status:"planned",...overrides};
}

test("ATLAS project list and detail routes return bounded local records",async()=>{
  const projects=new InMemoryAtlasProjectRegistry();
  projects.add(sample());
  projects.add(sample("atlas-research-01",{workspace:"research",status:"active",tags:["science"]}));
  const {server}=createConsoleServer({atlasProjects:projects});
  try {
    const port=await start(server);
    const list=await fetch(`http://127.0.0.1:${port}/v1/atlas/projects?workspace=research&limit=10`);
    assert.equal(list.status,200);
    const body=await list.json();
    assert.equal(body.count,1);
    assert.equal(body.items[0].id,"atlas-research-01");
    assert.equal(body.source,"atlas-project-registry");
    assert.equal(body.storage,"ephemeral-memory");
    assert.equal(body.durable,false);
    const detail=await fetch(`http://127.0.0.1:${port}/v1/atlas/projects/atlas-demo-01`);
    assert.equal(detail.status,200);
    assert.equal((await detail.json()).project.id,"atlas-demo-01");
  } finally { await stop(server); }
});

test("ATLAS project routes reject invalid filters and unknown query keys",async()=>{
  const {server}=createConsoleServer();
  try {
    const port=await start(server);
    for (const query of ["?limit=501","?status=running","?secret=1","?workspace="+ "x".repeat(81),"?limit=1&limit=2"]) {
      const response=await fetch(`http://127.0.0.1:${port}/v1/atlas/projects${query}`);
      assert.equal(response.status,400,query);
      assert.equal((await response.json()).error.code.startsWith("INVALID_"),true);
    }
  } finally { await stop(server); }
});

test("ATLAS project detail returns 404 for unknown records and write methods remain disabled",async()=>{
  const {server}=createConsoleServer();
  try {
    const port=await start(server);
    const missing=await fetch(`http://127.0.0.1:${port}/v1/atlas/projects/atlas-missing`);
    assert.equal(missing.status,404);
    assert.equal((await missing.json()).error.code,"PROJECT_NOT_FOUND");
    const write=await fetch(`http://127.0.0.1:${port}/v1/atlas/projects`,{method:"POST"});
    assert.equal(write.status,405);
  } finally { await stop(server); }
});


test("all ATLAS collection, detail and history routes fail closed for write methods",async()=>{
  const projects=new InMemoryAtlasProjectRegistry();
  projects.add(sample());
  const {server}=createConsoleServer({atlasProjects:projects});
  try{
    const port=await start(server);
    const base=`http://127.0.0.1:${port}`;
    const paths=[
      "/v1/atlas/projects",
      "/v1/atlas/projects/atlas-demo-01",
      "/v1/atlas/projects/atlas-demo-01/history"
    ];
    for(const path of paths){
      for(const method of ["POST","PUT","PATCH","DELETE"]){
        const response=await fetch(base+path,{method});
        assert.equal(response.status,405,`${method} ${path}`);
        assert.equal(response.headers.get("allow"),"GET",`${method} ${path} must advertise GET only`);
        const body=await response.json();
        assert.equal(body.error.code,"METHOD_NOT_ALLOWED",`${method} ${path}`);
      }
    }
    const unchanged=await projects.get("atlas-demo-01");
    assert.equal(unchanged.revision,1);
    assert.equal(unchanged.status,"planned");
    assert.equal(projects.history("atlas-demo-01").count,1);
  }finally{await stop(server);}
});
