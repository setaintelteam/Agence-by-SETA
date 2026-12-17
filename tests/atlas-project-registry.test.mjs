import test from "node:test";
import assert from "node:assert/strict";
import { AtlasProjectError, InMemoryAtlasProjectRegistry } from "../src/atlas/project-registry.mjs";

const project = (overrides={}) => ({id:"atlas-demo-01",name:"ATLAS Demo",description:"Synthetic project for local API tests.",owner:"test-owner",workspace:"engineering",tags:["SETA","demo"],status:"planned",...overrides});
const isCode = code => error => error instanceof AtlasProjectError && error.code === code;

test("adds and reads a normalized defensive project record", () => {
  const store = new InMemoryAtlasProjectRegistry();
  const created = store.add(project());
  assert.deepEqual(created.tags,["seta","demo"]);
  created.tags.push("changed");
  assert.deepEqual(store.get(created.id).tags,["seta","demo"]);
});
test("rejects invalid IDs, unknown fields and duplicate records", () => {
  const store = new InMemoryAtlasProjectRegistry();
  assert.throws(()=>store.add(project({id:"../secret"})),isCode("INVALID_PROJECT_ID"));
  assert.throws(()=>store.add({...project(),token:"secret"}),isCode("UNKNOWN_FIELD"));
  store.add(project());
  assert.throws(()=>store.add(project()),isCode("PROJECT_EXISTS"));
});
test("enforces capacity and bounded metadata", () => {
  const store = new InMemoryAtlasProjectRegistry({maxProjects:1});
  store.add(project());
  assert.throws(()=>store.add(project({id:"atlas-demo-02"})),isCode("REGISTRY_FULL"));
  assert.throws(()=>new InMemoryAtlasProjectRegistry({maxProjects:5001}),RangeError);
  assert.throws(()=>new InMemoryAtlasProjectRegistry({maxProjects:0}),RangeError);
  assert.throws(()=>store.add(project({tags:Array(21).fill("x")})),isCode("INVALID_PROJECT"));
});
test("filters and bounds deterministic list results", () => {
  const store = new InMemoryAtlasProjectRegistry({clock:(()=>{let n=0;return()=>new Date(1000*n++).toISOString();})()});
  store.add(project());
  store.add(project({id:"atlas-demo-02",workspace:"research",tags:["science"],status:"active"}));
  assert.equal(store.list({workspace:"research"}).count,1);
  assert.equal(store.list({tag:"science"}).items[0].id,"atlas-demo-02");
  assert.equal(store.list({status:"planned"}).count,1);
  assert.equal(store.list({limit:1}).items.length,1);
  assert.equal(store.list({limit:1}).truncated,true);
  assert.equal(store.list({limit:1}).durable,false);
  assert.throws(()=>store.list({limit:501}),isCode("INVALID_LIMIT"));
  assert.throws(()=>store.list({status:"running"}),isCode("INVALID_STATUS"));
});
test("returns a stable not-found error", () => {
  const store = new InMemoryAtlasProjectRegistry();
  assert.throws(()=>store.get("atlas-missing"),isCode("PROJECT_NOT_FOUND"));
});
