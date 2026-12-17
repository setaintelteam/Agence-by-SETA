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


test("creates a checksummed backup and restores it into a separate store",t=>{
 const sourcePath=fixture(t),targetPath=fixture(t);
 const source=new FileAtlasProjectStore({filePath:sourcePath});source.save(snapshot());
 const backup=source.createBackup();
 const envelope=JSON.parse(backup);
 assert.equal(envelope.format,"seta-atlas-project-backup");
 assert.match(envelope.checksum,/^[a-f0-9]{64}$/);
 const target=new FileAtlasProjectStore({filePath:targetPath});
 const result=target.restoreBackup(backup);
 assert.deepEqual(result,{restored:true,projects:1,history_events:1,checksum:envelope.checksum});
 assert.deepEqual(target.load(),snapshot());
});

test("rejects altered backup contents and unsupported backup envelopes",t=>{
 const path=fixture(t),store=new FileAtlasProjectStore({filePath:path});
 const sourcePath=fixture(t),source=new FileAtlasProjectStore({filePath:sourcePath});source.save(snapshot());
 const altered=JSON.parse(source.createBackup());altered.snapshot.projects[0].name="tampered";
 assert.throws(()=>store.restoreBackup(JSON.stringify(altered)),e=>e.code==="BACKUP_CHECKSUM_MISMATCH");
 assert.throws(()=>store.restoreBackup(JSON.stringify({format:"wrong",version:1,checksum:"0".repeat(64),snapshot:snapshot()})),e=>e.code==="INVALID_BACKUP");
 assert.deepEqual(store.load(),{format:"seta-atlas-project-store",version:1,projects:[],history:[]});
});

test("failed restore commit preserves the existing destination snapshot",t=>{
 const targetPath=fixture(t),sourcePath=fixture(t);
 const target=new FileAtlasProjectStore({filePath:targetPath});target.save(snapshot());
 const source=new FileAtlasProjectStore({filePath:sourcePath});const changed=snapshot();changed.projects[0].name="Backup version";source.save(changed);
 const failingFs={...nodeFs,renameSync(){throw new Error("injected restore rename failure");}};
 const failing=new FileAtlasProjectStore({filePath:targetPath,fs:failingFs});
 assert.throws(()=>failing.restoreBackup(source.createBackup()),e=>e.code==="STORE_WRITE_FAILED");
 assert.equal(target.load().projects[0].name,"ATLAS Demo");
 assert.deepEqual(readdirSync(dirname(targetPath)),["projects.json"]);
});

test("write interruption points preserve the last committed file",t=>{
 const failureModes=["open","write","close"];
 for(const mode of failureModes){
  const path=fixture(t),stable=new FileAtlasProjectStore({filePath:path});stable.save(snapshot());
  const failingFs={...nodeFs};
  if(mode==="open") failingFs.openSync=()=>{throw new Error("injected open failure");};
  if(mode==="write") failingFs.writeFileSync=(fd,data,encoding)=>{nodeFs.writeFileSync(fd,String(data).slice(0,12),encoding);throw new Error("injected partial write");};
  if(mode==="close") failingFs.closeSync=fd=>{nodeFs.closeSync(fd);throw new Error("injected close failure");};
  const failing=new FileAtlasProjectStore({filePath:path,fs:failingFs});
  const changed=snapshot();changed.projects[0].name="Uncommitted";
  assert.throws(()=>failing.save(changed),e=>e.code==="STORE_WRITE_FAILED",mode);
  assert.equal(stable.load().projects[0].name,"ATLAS Demo",mode);
  assert.deepEqual(readdirSync(dirname(path)),["projects.json"],mode);
 }
});


test("creates nested directories and round-trips Unicode and spaced file paths",t=>{
 const root=mkdtempSync(join(tmpdir(),"atlas recovery unicode "));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const path=join(root,"nested folder","projets-日本語-ñ.json");
 const store=new FileAtlasProjectStore({filePath:path});
 const value=snapshot();value.projects[0].name="ATLAS — recuperación 東京";
 store.save(value);
 assert.deepEqual(store.load(),value);
 const backup=store.createBackup();
 const restoredPath=join(root,"restore folder","restored projects.json");
 const restored=new FileAtlasProjectStore({filePath:restoredPath});
 restored.restoreBackup(backup);
 assert.deepEqual(restored.load(),value);
});

test("rejects oversized backup text before parsing or touching the destination",t=>{
 const path=fixture(t),store=new FileAtlasProjectStore({filePath:path,maxBytes:1024});
 store.save(snapshot());
 assert.throws(()=>store.restoreBackup(" ".repeat(1024+4097)),e=>e.code==="INVALID_BACKUP");
 assert.equal(store.load().projects[0].name,"ATLAS Demo");
});

test("rejects a structurally invalid snapshot even when its checksum is internally consistent",t=>{
 const {createHash}=await import("node:crypto");
 const path=fixture(t),store=new FileAtlasProjectStore({filePath:path});
 const invalid=snapshot();invalid.projects[0].unknown_field="not allowed";
 const checksum=createHash("sha256").update(JSON.stringify(invalid),"utf8").digest("hex");
 const backup=JSON.stringify({format:"seta-atlas-project-backup",version:1,checksum,snapshot:invalid});
 assert.throws(()=>store.restoreBackup(backup),e=>e.code==="INVALID_BACKUP");
 assert.deepEqual(store.load(),{format:"seta-atlas-project-store",version:1,projects:[],history:[]});
});
