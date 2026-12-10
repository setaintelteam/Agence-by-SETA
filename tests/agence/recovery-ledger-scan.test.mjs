import test from "node:test";
import assert from "node:assert/strict";
import { inspectRecoveryLedger } from "../../src/agence/recovery-ledger-scan.mjs";

function event(actor, key, kind, sequence, overrides = {}) {
  const taskId = "task-001";
  const fingerprint = "a".repeat(64);
  return {
    sequence,
    idempotency_key: `task:${actor}:${key}:${kind}`,
    record: {
      event_type: kind === "accepted" ? "agence.task.accepted" : "agence.task.terminal",
      task_id: taskId,
      actor_id: actor,
      request_fingerprint: fingerprint,
      ...(kind === "terminal" ? { result: { status: "SUCCEEDED" } } : {}),
      ...overrides
    }
  };
}

function makeStore(events, integrity = { valid: true, event_count: events.length }) {
  const byId = new Map(events.map(item => [item.idempotency_key, item]));
  return {
    async list() { return events; },
    async getById(key) { return byId.get(key) ?? null; },
    async verifyChain() { return integrity; }
  };
}

test("scans the ledger into a recovery queue without proposing redispatch", async () => {
  const events = [
    event("member-1", "done", "accepted", 1),
    event("member-1", "done", "terminal", 2),
    event("member-2", "uncertain", "accepted", 3)
  ];
  const result = await inspectRecoveryLedger({ auditStore: makeStore(events) });
  assert.equal(result.status, "INSPECTION_COMPLETE");
  assert.equal(result.task_count, 2);
  assert.equal(result.counts.TERMINAL_CONFIRMED, 1);
  assert.equal(result.counts.ACCEPTED_ONLY_INDETERMINATE, 1);
  assert.equal(result.safe_to_redispatch, false);
  assert.equal(result.automatic_action, "NONE");
});

test("stops the scan when ledger integrity fails", async () => {
  const events = [event("member-1", "done", "accepted", 1)];
  const result = await inspectRecoveryLedger({
    auditStore: makeStore(events, { valid: false, error: "hash mismatch" })
  });
  assert.equal(result.status, "LEDGER_INTEGRITY_FAILURE");
  assert.deepEqual(result.items, []);
});

test("reports unclassified task events instead of silently treating them as tasks", async () => {
  const events = [{
    sequence: 1,
    idempotency_key: "unexpected-key",
    record: { event_type: "agence.task.accepted" }
  }];
  const result = await inspectRecoveryLedger({ auditStore: makeStore(events) });
  assert.equal(result.unclassified_task_event_count, 1);
  assert.equal(result.task_count, 0);
});

test("requires a list-capable audit store", async () => {
  const result = await inspectRecoveryLedger({ auditStore: { getById: async () => null } });
  assert.equal(result.status, "INVALID_REQUEST");
});
