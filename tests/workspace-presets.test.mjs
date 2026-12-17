import test from "node:test";
import assert from "node:assert/strict";
import { createWorkspacePreset, serializeWorkspacePreset, parseWorkspacePreset, createPresetStore } from "../apps/web/workspace-presets.js";
const snapshot = () => ({ schemaVersion: "1.0.0", revision: 9, bounds: { width: 1200, height: 760 }, panels: [
{ id:"activity-flow",title:"Activity flow",x:20,y:24,width:520,height:300,minWidth:220,minHeight:140,dock:"float",visibility:"visible",zIndex:3 },
{ id:"context-inspector",title:"Context inspector",x:590,y:28,width:330,height:260,minWidth:220,minHeight:140,dock:"right",visibility:"visible",zIndex:2 },
{ id:"atlas-preview",title:"ATLAS preview",x:590,y:330,width:520,height:300,minWidth:220,minHeight:140,dock:"float",visibility:"hidden",zIndex:1 }] });
const fixedDate = "2026-12-16T12:00:00.000Z";
test("preset export/import round-trips a normalized, versioned workspace snapshot", () => {
 const preset=createWorkspacePreset("Research layout",snapshot(),fixedDate), imported=parseWorkspacePreset(serializeWorkspacePreset(preset));
 assert.equal(imported.format,"agence.workspace-preset"); assert.equal(imported.name,"Research layout"); assert.deepEqual(imported.snapshot.panels,snapshot().panels); assert.equal(imported.snapshot.revision,0);
});
test("import rejects unsupported versions, unknown panels, duplicates and unsafe geometry", () => {
 const base=createWorkspacePreset("Safe",snapshot(),fixedDate);
 assert.throws(()=>parseWorkspacePreset(JSON.stringify({...base,schemaVersion:99})),/supported/);
 const unknown=structuredClone(base); unknown.snapshot.panels[0].id="remote-command"; assert.throws(()=>parseWorkspacePreset(JSON.stringify(unknown)),/unknown or duplicate/);
 const duplicate=structuredClone(base); duplicate.snapshot.panels[1].id="activity-flow"; assert.throws(()=>parseWorkspacePreset(JSON.stringify(duplicate)),/unknown or duplicate/);
 const unsafe=structuredClone(base); unsafe.snapshot.panels[0].x=900; assert.throws(()=>parseWorkspacePreset(JSON.stringify(unsafe)),/Panel x/);
 assert.throws(()=>parseWorkspacePreset("x".repeat(128*1024+1)),/128 KB/);
});
test("preset store replaces same-name layouts and caps stored presets", () => {
 const values=new Map(), storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)}, store=createPresetStore(storage);
 const first=store.save(createWorkspacePreset("Daily",snapshot(),fixedDate)), second=store.save(createWorkspacePreset("Daily",snapshot(),"2026-12-16T13:00:00.000Z"));
 assert.equal(store.list().length,1); assert.equal(store.get(first.id),null); assert.equal(store.get(second.id).name,"Daily");
 for(let i=0;i<21;i++) store.save(createWorkspacePreset(`Layout ${i}`,snapshot(),new Date(Date.UTC(2026,11,17,0,i)).toISOString()));
 assert.equal(store.list().length,20);
});
test("preset store tolerates malformed local storage content",()=>{ const store=createPresetStore({getItem:()=>"{broken",setItem(){}}); assert.deepEqual(store.list(),[]); });
