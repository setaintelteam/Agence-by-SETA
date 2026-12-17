import test from "node:test";
import assert from "node:assert/strict";
import { RsuGraphStore, canonicalizeRsu, digestRsu } from "../src/ralm/rsu-graph-store.mjs";

const scope = { scope_type: "workspace", scope_id: "lab-a" };
const otherScope = { scope_type: "workspace", scope_id: "lab-b" };
const validate = (r) => Boolean(r && typeof r.rsu_id === "string" && r.scope && r.payload && typeof r.kind === "string");
const entity = (id, label, selectedScope = scope) => ({
  schema_version: "1.0.0", rsu_id: id, kind: "entity", payload: { label },
  scope: selectedScope, confidence: { value: 1, calibration: "uncalibrated" },
  provenance: { source_type: "user_input", source_id: "test", observed_at: "2026-01-01T00:00:00Z", transformation: "fixture" },
  status: "candidate", permissions: { visibility: "workspace", processing: ["parse", "retrieve"] }
});
const relation = (id, subject_id, object_id, selectedScope = scope) => ({
  schema_version: "1.0.0", rsu_id: id, kind: "relation",
  payload: { subject_id, predicate: "connected_to", object_id },
  scope: selectedScope, confidence: { value: 0.8, calibration: "uncalibrated" },
  provenance: { source_type: "derived", source_id: "test", observed_at: "2026-01-01T00:00:00Z", transformation: "fixture" },
  status: "candidate", permissions: { visibility: "workspace", processing: ["retrieve", "reason"] }
});

test("canonical serialization and digest ignore object insertion order", () => {
  assert.equal(canonicalizeRsu({ b: 2, a: 1 }), canonicalizeRsu({ a: 1, b: 2 }));
  assert.equal(digestRsu({ b: 2, a: 1 }), digestRsu({ a: 1, b: 2 }));
});

test("inserts, retrieves and lists records within exact scope", () => {
  const store = new RsuGraphStore({ validate });
  store.insert(entity("entity:a1", "Alpha"));
  store.insert(entity("entity:b1", "Beta", otherScope));
  assert.equal(store.get("entity:a1", scope).payload.label, "Alpha");
  assert.equal(store.get("entity:b1", scope), null);
  assert.equal(store.list(scope).length, 1);
});

test("does not expose mutable internal records", () => {
  const store = new RsuGraphStore({ validate });
  store.insert(entity("entity:a1", "Alpha"));
  const returned = store.get("entity:a1", scope);
  returned.payload.label = "tampered";
  assert.equal(store.get("entity:a1", scope).payload.label, "Alpha");
});

test("adds relations only when both endpoints exist in same scope", () => {
  const store = new RsuGraphStore({ validate });
  store.insert(entity("entity:a1", "Alpha"));
  store.insert(entity("entity:b1", "Beta"));
  store.insert(relation("relation:r1", "entity:a1", "entity:b1"));
  assert.equal(store.related("entity:a1", scope, { direction: "out" }).length, 1);
  assert.equal(store.related("entity:b1", scope, { direction: "in" }).length, 1);
  assert.throws(() => store.insert(relation("relation:r2", "entity:a1", "missing:b1")), /endpoints/);
});

test("rejects duplicate IDs, invalid records and over-quota inserts", () => {
  const store = new RsuGraphStore({ validate, maxRecords: 1 });
  store.insert(entity("entity:a1", "Alpha"));
  assert.throws(() => store.insert(entity("entity:a1", "Again")), /already exists/);
  assert.throws(() => store.insert({ nope: true }), /schema validation/);
  assert.throws(() => store.insert(entity("entity:b1", "Beta")), /quota/);
});

test("rejects cyclic RSU input before canonical hashing", () => {
  const store = new RsuGraphStore({ validate });
  const cyclic = entity("entity:cycle", "Cycle");
  cyclic.payload.self = cyclic;
  assert.throws(() => store.insert(cyclic), /acyclic JSON/);
});

test("enforces byte and query limits", () => {
  const store = new RsuGraphStore({ validate, maxBytes: 300 });
  assert.throws(() => store.insert(entity("entity:a1", "x".repeat(500))), /byte limit/);
  const normal = new RsuGraphStore({ validate });
  normal.insert(entity("entity:a1", "Alpha"));
  assert.throws(() => normal.list(scope, { limit: 1001 }), /limit/);
});

test("deletes a node and its incident relations only in its own scope", () => {
  const store = new RsuGraphStore({ validate });
  store.insert(entity("entity:a1", "Alpha"));
  store.insert(entity("entity:b1", "Beta"));
  store.insert(relation("relation:r1", "entity:a1", "entity:b1"));
  assert.equal(store.delete("entity:a1", otherScope), false);
  assert.equal(store.delete("entity:a1", scope), true);
  assert.equal(store.get("relation:r1", scope), null);
  assert.equal(store.size, 1);
});
