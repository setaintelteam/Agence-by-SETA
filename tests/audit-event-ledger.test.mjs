import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { auditPayloadDigest, canonicalJson, createAuditEventLedger } from "../src/audit/audit-event-ledger.mjs";

const schema = JSON.parse(readFileSync(new URL("../schemas/audit-event/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/audit-event/synthetic-test-event-1.0.0.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);
const makeEvent = (overrides = {}) => {
  const event = structuredClone(fixture);
  Object.assign(event, overrides);
  event.event_payload = overrides.event_payload ?? { status: "VALIDATED" };
  event.payload_digest = auditPayloadDigest(event.event_payload);
  return event;
};
const ledger = (maxEvents) => createAuditEventLedger({ validateEvent: validate, ...(maxEvents ? { maxEvents } : {}) });

test("canonical JSON sorts object keys but preserves array order", () => {
  assert.equal(canonicalJson({ z: 1, a: { y: 2, x: 3 } }), '{"a":{"x":3,"y":2},"z":1}');
  assert.notEqual(canonicalJson([1, 2]), canonicalJson([2, 1]));
});

test("accepts the first event and advances sequence and aggregate version", () => {
  const store = ledger();
  const result = store.append(makeEvent({ sequence: 1, aggregate_version: 1 }));
  assert.equal(result.accepted, true);
  assert.equal(store.size, 1);
  assert.equal(store.aggregateVersion(fixture.project_id, fixture.task_id), 1);
});

test("accepts an identical event replay idempotently without appending twice", () => {
  const store = ledger();
  const event = makeEvent({ sequence: 1, aggregate_version: 1 });
  assert.equal(store.append(event).accepted, true);
  const replay = store.append(event);
  assert.equal(replay.replayed, true);
  assert.equal(store.size, 1);
});

test("rejects reuse of an event ID with a changed payload", () => {
  const store = ledger();
  store.append(makeEvent({ sequence: 1, aggregate_version: 1 }));
  assert.throws(() => store.append(makeEvent({ sequence: 1, aggregate_version: 1, event_payload: { status: "FAILED" } })), /AUDIT_EVENT_ID_CONFLICT/);
});

test("rejects out-of-order global sequence values", () => {
  const store = ledger();
  assert.throws(() => store.append(makeEvent({ sequence: 2, aggregate_version: 1 })), /AUDIT_SEQUENCE_CONFLICT/);
});

test("requires aggregate versions to advance exactly once", () => {
  const store = ledger();
  store.append(makeEvent({ sequence: 1, aggregate_version: 1 }));
  assert.throws(() => store.append(makeEvent({ sequence: 2, aggregate_version: 3, event_id: "event-second-001" })), /AUDIT_AGGREGATE_VERSION_CONFLICT/);
});

test("rejects payload digest mismatch", () => {
  const store = ledger();
  const event = makeEvent({ sequence: 1, aggregate_version: 1 });\n  event.payload_digest = "sha256:" + "0".repeat(64);\n  assert.throws(() => store.append(event), /AUDIT_PAYLOAD_DIGEST_MISMATCH/);
});

test("rejects secret-bearing payload keys instead of silently storing them", () => {
  const store = ledger();
  assert.throws(() => store.append(makeEvent({ sequence: 1, aggregate_version: 1, event_payload: { access_token: "synthetic-secret" } })), /AUDIT_SENSITIVE_FIELD_REJECTED/);
});

test("enforces payload size and nesting bounds", () => {
  const store = ledger();
  assert.throws(() => store.append(makeEvent({ sequence: 1, aggregate_version: 1, event_payload: { data: "x".repeat(17000) } })), /AUDIT_PAYLOAD_STRING_TOO_LONG|AUDIT_PAYLOAD_TOO_LARGE/);
  const nested = { value: true };
  let deep = nested;
  for (let i = 0; i < 10; i++) deep = { child: deep };
  assert.throws(() => store.append(makeEvent({ sequence: 1, aggregate_version: 1, event_payload: deep })), /AUDIT_PAYLOAD_DEPTH_EXCEEDED/);
});

test("enforces bounded ledger capacity", () => {
  const store = ledger(1);
  store.append(makeEvent({ sequence: 1, aggregate_version: 1 }));
  assert.throws(() => store.append(makeEvent({ sequence: 2, aggregate_version: 2, event_id: "event-second-001" })), /AUDIT_LEDGER_CAPACITY_REACHED/);
});

test("returns defensive copies so callers cannot mutate stored history", () => {
  const store = ledger();
  store.append(makeEvent({ sequence: 1, aggregate_version: 1 }));
  const returned = store.list();
  returned[0].event_payload.status = "TAMPERED";
  assert.equal(store.list()[0].event_payload.status, "VALIDATED");
});
