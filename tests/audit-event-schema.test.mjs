import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync(new URL("../schemas/audit-event/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/audit-event/synthetic-test-event-1.0.0.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);

test("accepts the synthetic version 1.0.0 audit event", () => {
  assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
});

test("rejects unknown event properties", () => {
  assert.equal(validate({ ...fixture, trusted: true }), false);
});

test("rejects unknown event types", () => {
  assert.equal(validate({ ...fixture, event_type: "task.magic" }), false);
});

test("rejects invalid event timestamps", () => {
  assert.equal(validate({ ...fixture, occurred_at: "not-a-date" }), false);
});

test("requires a positive event sequence", () => {
  assert.equal(validate({ ...fixture, sequence: 0 }), false);
});

test("requires a bounded correlation identifier", () => {
  assert.equal(validate({ ...fixture, correlation_id: "x" }), false);
});

test("requires SHA-256 digest notation", () => {
  assert.equal(validate({ ...fixture, payload_digest: "hash" }), false);
});

test("rejects duplicate evidence references", () => {
  assert.equal(validate({ ...fixture, evidence_refs: ["urn:test:evidence", "urn:test:evidence"] }), false);
});

test("bounds the event payload property count", () => {
  const event_payload = Object.fromEntries(Array.from({ length: 51 }, (_, i) => ["field_" + i, i]));
  assert.equal(validate({ ...fixture, event_payload }), false);
});

test("accepts an event with optional authorization and parent references", () => {
  assert.equal(validate({
    ...fixture,
    parent_task_id: "SETA-TASK-PARENT-001",
    authorization_decision_ref: "urn:seta:test:decision:001"
  }), true);
});
