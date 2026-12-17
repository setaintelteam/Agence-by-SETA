import test from "node:test";
import assert from "node:assert/strict";
import { InMemoryProjectRegistry, ProjectRegistryError, hasUniqueProjectIds } from "../src/atlas/project-registry.mjs";

function fixture(overrides = {}) {
  return { id:"atlas-demo-01", name:"ATLAS Demonstration", description:"Synthetic project used for local contract tests.", owner:"test-owner", workspace:"engineering", tags:["SETA","demo"], ...overrides };
}
function registry() {
  let tick = 0;
  return new InMemoryProjectRegistry({ clock: () => new Date(Date.UTC(2026,0,1,0,0,tick++)).toISOString() });
}
function code(expected) {
  return error => error instanceof ProjectRegistryError && error.code === expected;
}

test("creates versioned projects with normalized tags and defensive snapshots", () => {
  const store = registry();
  const created = store.create(fixture());
  assert.equal(created.revision, 1);
  assert.deepEqual(created.tags, ["seta","demo"]);
  created.tags.push("mutated");
  assert.deepEqual(store.get(created.id).tags, ["seta","demo"]);
});
test("rejects malformed identifiers, unknown fields and oversized records", () => {
  const store = registry();
  assert.throws(() => store.create(fixture({id:"../secret"})), code("INVALID_PROJECT_ID"));
  assert.throws(() => store.create({...fixture(), api_key:"not-allowed"}), code("UNKNOWN_FIELD"));
  assert.throws(() => store.create(fixture({description:"x".repeat(2001)})), code("INVALID_FIELD"));
  assert.throws(() => store.create(fixture({tags:Array(21).fill("x")})), code("INVALID_TAGS"));
});
test("rejects duplicate IDs and capacity overflow", () => {
  const store = new InMemoryProjectRegistry({maxProjects:1});
  store.create(fixture());
  assert.throws(() => store.create(fixture()), code("PROJECT_EXISTS"));
  assert.throws(() => store.create(fixture({id:"atlas-demo-02"})), code("REGISTRY_FULL"));
});
test("lists with bounded pagination and deterministic ordering", () => {
  const store = registry();
  store.create(fixture({id:"atlas-demo-02",tags:["research"]}));
  store.create(fixture({id:"atlas-demo-01",tags:["engineering"]}));
  const result = store.list({limit:1});
  assert.equal(result.count,2);
  assert.equal(result.items.length,1);
  assert.equal(result.truncated,true);
  assert.equal(result.items[0].id,"atlas-demo-02");
  assert.equal(result.storage,"process-memory-reference-only");
});
test("filters by status, workspace and tag", () => {
  const store = registry();
  store.create(fixture());
  store.create(fixture({id:"atlas-demo-02",workspace:"research",tags:["science"]}));
  assert.equal(store.list({workspace:"research"}).count,1);
  assert.equal(store.list({tag:"science"}).count,1);
  assert.equal(store.list({status:"planned"}).count,2);
});
test("requires optimistic revision on updates and detects conflicts", () => {
  const store = registry();
  const first = store.create(fixture());
  const updated = store.update(first.id,{name:"Updated ATLAS Project"},{expectedRevision:1});
  assert.equal(updated.revision,2);
  assert.throws(() => store.update(first.id,{name:"Stale write"},{expectedRevision:1}),code("REVISION_CONFLICT"));
});
test("updates only allowed metadata fields", () => {
  const store = registry();
  const first = store.create(fixture());
  assert.throws(() => store.update(first.id,{status:"archived"},{expectedRevision:1}),code("INVALID_PATCH"));
  assert.throws(() => store.update(first.id,{name:"x",credential:"secret"},{expectedRevision:1}),code("INVALID_PATCH"));
});
test("enforces explicit project lifecycle transitions", () => {
  const store = registry();
  const first = store.create(fixture());
  const active = store.transition(first.id,"active",{expectedRevision:1});
  const paused = store.transition(first.id,"paused",{expectedRevision:2});
  const archived = store.transition(first.id,"archived",{expectedRevision:3});
  assert.deepEqual([active.status,paused.status,archived.status],["active","paused","archived"]);
  assert.throws(() => store.transition(first.id,"active",{expectedRevision:4}),code("INVALID_TRANSITION"));
});
test("rejects stale transition revisions and unsupported statuses", () => {
  const store = registry();
  const first = store.create(fixture());
  assert.throws(() => store.transition(first.id,"running",{expectedRevision:1}),code("INVALID_STATUS"));
  assert.throws(() => store.transition(first.id,"active",{expectedRevision:2}),code("REVISION_CONFLICT"));
});
test("returns stable not-found errors", () => {
  const store = registry();
  assert.throws(() => store.get("atlas-demo-01"),code("PROJECT_NOT_FOUND"));
  assert.throws(() => store.transition("atlas-demo-01","active",{expectedRevision:1}),code("PROJECT_NOT_FOUND"));
});
test("rejects unbounded limits and malformed list filters", () => {
  const store = registry();
  assert.throws(() => store.list({limit:0}),code("INVALID_LIMIT"));
  assert.throws(() => store.list({limit:501}),code("INVALID_LIMIT"));
  assert.throws(() => store.list({tag:42}),code("INVALID_FILTER"));
  assert.throws(() => store.list({workspace:42}),code("INVALID_FILTER"));
});

test("project ID uniqueness helper rejects duplicate and malformed collections", () => {
  assert.equal(hasUniqueProjectIds([{id:"atlas-one"},{id:"atlas-two"}]),true);
  assert.equal(hasUniqueProjectIds([{id:"atlas-one"},{id:"atlas-one"}]),false);
  assert.equal(hasUniqueProjectIds([{name:"missing-id"}]),false);
  assert.equal(hasUniqueProjectIds(null),false);
});
