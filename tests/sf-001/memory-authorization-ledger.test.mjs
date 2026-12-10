import test from "node:test";
import assert from "node:assert/strict";
import { createMemoryAuthorizationLedger } from "../../src/sf-001/memory-authorization-ledger.mjs";

function event(event_id, overrides = {}) {
  return {
    event_version: "1.0.0",
    event_id,
    event_type: "authorization_decision_recorded",
    audit_correlation_id: "corr-1",
    decision: "deny",
    execution_authorized: false,
    ...overrides
  };
}

test("appends an event and returns an explicitly non-durable receipt", () => {
  const ledger = createMemoryAuthorizationLedger();
  const receipt = ledger.appendAuthorizationEvent("tenant-a", event("evt-1"));
  assert.equal(receipt.event_id, "evt-1");
  assert.equal(receipt.backend, "memory-reference");
  assert.equal(receipt.commit_boundary, "process-memory");
  assert.equal(receipt.durable, false);
});

test("rejects duplicate event IDs within one namespace", () => {
  const ledger = createMemoryAuthorizationLedger();
  ledger.appendAuthorizationEvent("tenant-a", event("evt-1"));
  assert.throws(
    () => ledger.appendAuthorizationEvent("tenant-a", event("evt-1")),
    /duplicate_event_id/
  );
});

test("allows the same event ID in a different namespace", () => {
  const ledger = createMemoryAuthorizationLedger();
  ledger.appendAuthorizationEvent("tenant-a", event("evt-1"));
  assert.doesNotThrow(() => ledger.appendAuthorizationEvent("tenant-b", event("evt-1")));
});

test("reads only within the requested namespace", () => {
  const ledger = createMemoryAuthorizationLedger();
  ledger.appendAuthorizationEvent("tenant-a", event("evt-a"));
  ledger.appendAuthorizationEvent("tenant-b", event("evt-b"));
  assert.deepEqual(
    ledger.readAuthorizationEvents({ namespace: "tenant-a" }).events.map((item) => item.event_id),
    ["evt-a"]
  );
  assert.deepEqual(ledger.readAuthorizationEvents({ namespace: "tenant-c" }).events, []);
});

test("filters by correlation ID and paginates in append order", () => {
  const ledger = createMemoryAuthorizationLedger();
  ledger.appendAuthorizationEvent("tenant-a", event("evt-1", { audit_correlation_id: "corr-a" }));
  ledger.appendAuthorizationEvent("tenant-a", event("evt-2", { audit_correlation_id: "corr-b" }));
  ledger.appendAuthorizationEvent("tenant-a", event("evt-3", { audit_correlation_id: "corr-a" }));

  const first = ledger.readAuthorizationEvents({
    namespace: "tenant-a", correlationId: "corr-a", limit: 1
  });
  assert.deepEqual(first.events.map((item) => item.event_id), ["evt-1"]);
  assert.equal(typeof first.nextCursor, "string");

  const second = ledger.readAuthorizationEvents({
    namespace: "tenant-a", correlationId: "corr-a", limit: 1, cursor: first.nextCursor
  });
  assert.deepEqual(second.events.map((item) => item.event_id), ["evt-3"]);
  assert.equal(second.nextCursor, null);
});

test("returned events cannot mutate stored ledger entries", () => {
  const ledger = createMemoryAuthorizationLedger();
  ledger.appendAuthorizationEvent("tenant-a", event("evt-1", { metadata: { label: "original" } }));
  const read = ledger.readAuthorizationEvents({ namespace: "tenant-a" });
  read.events[0].metadata.label = "changed";
  assert.equal(
    ledger.readAuthorizationEvents({ namespace: "tenant-a" }).events[0].metadata.label,
    "original"
  );
});

test("rejects malformed events and execution-authorized records", () => {
  const ledger = createMemoryAuthorizationLedger();
  for (const candidate of [
    null,
    event(""),
    event("evt-2", { event_version: "2.0.0" }),
    event("evt-3", { event_type: "other" }),
    event("evt-4", { execution_authorized: true }),
    event("evt-5", { decision: "maybe" })
  ]) {
    assert.throws(() => ledger.appendAuthorizationEvent("tenant-a", candidate));
  }
});

test("requires an explicit namespace and bounded page sizes", () => {
  const ledger = createMemoryAuthorizationLedger();
  assert.throws(() => ledger.appendAuthorizationEvent(" ", event("evt-1")));
  assert.throws(() => ledger.readAuthorizationEvents({ namespace: "" }));
  assert.throws(() => ledger.readAuthorizationEvents({ namespace: "tenant-a", limit: 0 }));
  assert.throws(() => ledger.readAuthorizationEvents({ namespace: "tenant-a", limit: 101 }));
});

test("rejects malformed cursors and offsets beyond the filtered result", () => {
  const ledger = createMemoryAuthorizationLedger();
  ledger.appendAuthorizationEvent("tenant-a", event("evt-1"));
  assert.throws(() => ledger.readAuthorizationEvents({
    namespace: "tenant-a", cursor: "not-a-cursor"
  }));
  assert.throws(() => ledger.readAuthorizationEvents({
    namespace: "tenant-a", cursor: "memory-cursor:v1:2"
  }));
});
