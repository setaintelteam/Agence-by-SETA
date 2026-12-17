import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import * as nodeFs from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { AtlasFileStoreError, FileAtlasProjectStore } from "../src/atlas/file-project-store.mjs";

const project = { id:"atlas-demo-01", name:"ATLAS Demo", description:"Synthetic persisted project.", owner:"test-owner", workspace:"engineering", tags:["atlas"], status:"planned", created_at:"2026-12-16T00:00:00.000Z", updated_at:"2026-12-16T00:00:00.000Z", revision:1 };
const snapshot = () => ({ format:"seta-atlas-project-store", version:1, projects:[structuredClone(project)], history:[{event_id:"atlas-demo-01:1",project_id:"atlas-demo-01",revision:1,operation:"created",occurred_at:project.created_at,record:structuredClone(project)}] });
function fixture(t) { const root=mkdtempSync(join(tmpdir(),"atlas-store-")); t.after(()=>rmSync(root,{recursive:true,force:true})); return join(root,"projects.json"); }

test("missing store loads as an empty versioned snapshot",t=>{ const store=new FileAtlasProjectStore({filePath:fixture(t)}); assert.deepEqual(store.load(),{format:"seta-atlas-project-store",version:1,projects:[],history:[]}); });
test("commits and reloads a validated snapshot through a temporary-file rename",t=>{ const path=fixture(t); const store=new FileAtlasProjectStore({filePath:path}); store.save(snapshot()); const loaded=store.load(); assert.deepEqual(loaded,snapshot()); loaded.projects[0].name="mutated"; assert.equal(store.load().projects[0].name,"ATLAS Demo"); assert.match(readFileSync(path,"utf8"),/"version":1/); });
test("rejects malformed JSON and unknown or duplicate project records",t=>{ const path=fixture(t); const store=new FileAtlasProjectStore({filePath:path}); writeFileSync(path,"{broken"); assert.throws(()=>store.load(),e=>e instanceof AtlasFileStoreError&&e.code==="INVALID_SNAPSHOT"); assert.throws(()=>store.save({...snapshot(),projects:[project,project]}),e=>e.code==="INVALID_SNAPSHOT"); });
test("rejects history that references a missing project or mismatched revision",t=>{ const store=new FileAtlasProjectStore({filePath:fixture(t)}); const value=snapshot(); value.history[0].revision=2; assert.throws(()=>store.save(value),e=>e.code==="INVALID_SNAPSHOT"); });
test("enforces configured byte bounds before writing",t=>{ const store=new FileAtlasProjectStore({filePath:fixture(t),maxBytes:1024}); assert.throws(()=>store.save({...snapshot(),history:Array.from({length:10},(_,i)=>({...snapshot().history[0],event_id:"event-"+i}))}),e=>e.code==="STORE_TOO_LARGE"); });

test("rename failure preserves the previous snapshot and cleans the temporary file",t=>{ const path=fixture(t); const initial=new FileAtlasProjectStore({filePath:path}); initial.save(snapshot()); const failingFs={...nodeFs,renameSync(){throw new Error("injected rename failure");}}; const failing=new FileAtlasProjectStore({filePath:path,fs:failingFs}); const changed=snapshot(); changed.projects[0].name="Changed"; assert.throws(()=>failing.save(changed),e=>e.code==="STORE_WRITE_FAILED"); assert.equal(initial.load().projects[0].name,"ATLAS Demo"); assert.deepEqual(readdirSync(dirname(path)),[ "projects.json" ]); });
