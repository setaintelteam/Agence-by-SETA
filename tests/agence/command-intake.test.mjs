import test from "node:test";
import assert from "node:assert/strict";
import { receiveCommand } from "../../src/agence/command-intake.mjs";

const payload = {
  command_id: "CMD-001",
  actor_id: "MEMBER-001",
  source: "sreek-console",
  division: "seta",
  action: "start_simulation",
  command: "simulate resource allocation",
  organization: "SREEK Forces"
};

function makeStore() {
  const records = [];
  return {
    records,
    async append(record, options) {
      records.push({ record, options });
    }
  };
}

test("SF-MOD-001 records command and returns pending approval without execution", async () => {
  const store = makeStore();
  const result = await receiveCommand(payload, {
    auditStore: store,
    clock: () => new Date("2026-12-09T20:00:00.000Z")
  });
  assert.equal(result.status, 202);
  assert.equal(result.body.status, "RECEIVED_PENDING_APPROVAL");
  assert.equal(result.body.approval_required, true);
  assert.equal(result.body.execution, "NOT_EXECUTED");
  assert.equal(store.records.length, 1);
  assert.equal(store.records[0].record.status, "RECEIVED — PENDING APPROVAL");
  assert.equal(store.records[0].options.idempotencyKey, "CMD-001");
});

test("SF-MOD-001 rejects incomplete command envelopes", async () => {
  const result = await receiveCommand({ ...payload, actor_id: "" }, { auditStore: makeStore() });
  assert.equal(result.status, 400);
  assert.ok(result.body.fields.includes("actor_id"));
});

test("SF-MOD-001 fails closed when durable audit storage is unavailable", async () => {
  const result = await receiveCommand(payload);
  assert.equal(result.status, 503);
  assert.equal(result.body.error, "durable_audit_store_unavailable");
});

test("SF-MOD-001 reports duplicate command IDs without executing them", async () => {
  const store = {
    async append() {
      const error = new Error("duplicate");
      error.code = "DUPLICATE_RECORD";
      throw error;
    }
  };
  const result = await receiveCommand(payload, { auditStore: store });
  assert.equal(result.status, 409);
  assert.equal(result.body.error, "duplicate_command_id");
});
