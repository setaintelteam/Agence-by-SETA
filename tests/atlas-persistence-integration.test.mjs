import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AtlasProjectError, InMemoryAtlasProjectRegistry } from "../src/atlas/project-registry.mjs";
import { FileAtlasProjectStore } from "../src/atlas/file-project-store.mjs";

const project=(overrides={})=>({id:"atlas-demo-01",name:"ATLAS Demo",description:"Synthetic project for local API tests.",owner:"test-owner",workspace:"engineering",tags:["SETA","demo"],status:"planned",...overrides});
const code=value=>error=>error instanceof AtlasProjectError&&error.code===value;
function pathFor(t){const dir=mkdtempSync(join(tmpdir(),"atlas-registry-"));t.after(()=>rmSync(dir,{recursive:true,force:true}));return join(dir,"projects.json");}

test("optional store persists project creation and reloads after registry restart",t=>{
 const filePath=pathFor(t),store=()=>new FileAtlasProjectStore({filePath});
 const first=new InMemoryAtlasProjectRegistry({store:store(),clock:()=>"2026-12-16T00:00:00.000Z"});
 const created=first.add(project());assert.equal(created.revision,1);assert.equal(first.storage,"local-file");
 const restarted=new InMemoryAtlasProjectRegistry({store:store()});assert.deepEqual(restarted.get(created.id),created);assert.equal(restarted.history(created.id).count,1);
});
test("revision-checked updates persist immutable revision snapshots",t=>{
 const filePath=pathFor(t),store=()=>new FileAtlasProjectStore({filePath});
 const registry=new InMemoryAtlasProjectRegistry({store:store(),clock:(()=>{let n=0;return()=>new Date(1000*n++).toISOString();})()});
 registry.add(project());const updated=registry.update("atlas-demo-01",{status:"active",name:"ATLAS Active"},{expectedRevision:1});
 assert.equal(updated.revision,2);assert.equal(updated.status,"active");
 const history=registry.history("atlas-demo-01");assert.deepEqual(history.items.map(x=>x.revision),[2,1]);assert.equal(history.items[1].record.name,"ATLAS Demo");
 const restarted=new InMemoryAtlasProjectRegistry({store:store()});assert.deepEqual(restarted.get("atlas-demo-01"),updated);assert.equal(restarted.history("atlas-demo-01").count,2);
});
test("stale or missing expected revision and unsupported fields fail without changing the record",()=>{
 const registry=new InMemoryAtlasProjectRegistry();registry.add(project());
 assert.throws(()=>registry.update("atlas-demo-01",{status:"active"}),code("EXPECTED_REVISION_REQUIRED"));
 assert.throws(()=>registry.update("atlas-demo-01",{status:"active"},{expectedRevision:2}),code("REVISION_CONFLICT"));
 assert.throws(()=>registry.update("atlas-demo-01",{token:"no"},{expectedRevision:1}),code("UNKNOWN_FIELD"));
 assert.equal(registry.get("atlas-demo-01").revision,1);
});
test("failed storage commit does not mutate the in-memory registry",()=>{
 const store={load:()=>({format:"seta-atlas-project-store",version:1,projects:[],history:[]}),save:()=>{throw new Error("disk unavailable");}};
 const registry=new InMemoryAtlasProjectRegistry({store});
 assert.throws(()=>registry.add(project()),code("STORE_WRITE_FAILED"));
 assert.throws(()=>registry.get("atlas-demo-01"),code("PROJECT_NOT_FOUND"));
});
test("invalid persisted snapshots fail closed at registry startup",()=>{
 const store={load:()=>({format:"wrong",version:1,projects:[],history:[]}),save:()=>{}};
 assert.throws(()=>new InMemoryAtlasProjectRegistry({store}),code("STORE_INVALID"));
});
test("history pagination is bounded and returns newest revisions first",()=>{
 const registry=new InMemoryAtlasProjectRegistry();registry.add(project());
 registry.update("atlas-demo-01",{status:"active"},{expectedRevision:1});
 registry.update("atlas-demo-01",{status:"paused"},{expectedRevision:2});
 const page=registry.history("atlas-demo-01",{limit:2});assert.deepEqual(page.items.map(x=>x.revision),[3,2]);assert.equal(page.truncated,true);assert.equal(page.next_before_revision,2);
 const older=registry.history("atlas-demo-01",{beforeRevision:2});assert.deepEqual(older.items.map(x=>x.revision),[1]);
});
