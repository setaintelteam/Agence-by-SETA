import test from "node:test";
import assert from "node:assert/strict";
import { createConsoleServer } from "../src/console/server.mjs";
import { InMemoryAtlasProjectRegistry } from "../src/atlas/project-registry.mjs";

async function start(server){await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve);});return server.address().port;}
async function stop(server){if(!server.listening)return;await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));}
const sample={id:"atlas-history-01",name:"History Demo",description:"Synthetic revision history fixture.",owner:"test-owner",workspace:"engineering",tags:["atlas"],status:"planned"};

test("read-only project history endpoint returns bounded newest-first revision records",async()=>{
 const atlasProjects=new InMemoryAtlasProjectRegistry();atlasProjects.add(sample);atlasProjects.update(sample.id,{status:"active"},{expectedRevision:1});
 const {server}=createConsoleServer({atlasProjects});
 try{const port=await start(server);const response=await fetch(`http://127.0.0.1:${port}/v1/atlas/projects/${sample.id}/history?limit=1`);
 assert.equal(response.status,200);const body=await response.json();assert.equal(body.project_id,sample.id);assert.equal(body.count,1);assert.equal(body.items[0].revision,2);assert.equal(body.truncated,true);assert.equal(body.storage,"ephemeral-memory");assert.equal(body.durable,false);
 }finally{await stop(server);}
});
test("history endpoint rejects duplicate, unknown and malformed query parameters",async()=>{
 const {server}=createConsoleServer();try{const port=await start(server);for(const query of ["?limit=0","?limit=101","?before_revision=0","?secret=1","?limit=1&limit=2"]){const response=await fetch(`http://127.0.0.1:${port}/v1/atlas/projects/atlas-history-01/history${query}`);assert.equal(response.status,400,query);}}
 finally{await stop(server);}
});
test("history endpoint returns not-found for unknown project and detail remains available",async()=>{
 const atlasProjects=new InMemoryAtlasProjectRegistry();atlasProjects.add(sample);const {server}=createConsoleServer({atlasProjects});
 try{const port=await start(server);const missing=await fetch(`http://127.0.0.1:${port}/v1/atlas/projects/no-project/history`);assert.equal(missing.status,404);const detail=await fetch(`http://127.0.0.1:${port}/v1/atlas/projects/${sample.id}`);assert.equal(detail.status,200);}
 finally{await stop(server);}
});
test("health reports the configured storage mode without claiming durable database readiness",async()=>{
 const atlasProjects=new InMemoryAtlasProjectRegistry({store:{load:()=>({format:"seta-atlas-project-store",version:1,projects:[],history:[]}),save:()=>{}}});const {server}=createConsoleServer({atlasProjects});
 try{const port=await start(server);const body=await(await fetch(`http://127.0.0.1:${port}/health`)).json();assert.equal(body.storage,"local-file");assert.equal(body.atlas_durable,false);assert.equal(body.production_ready,false);}
 finally{await stop(server);}
});
