import test from "node:test";
import assert from "node:assert/strict";
import { inspectTaskRecovery } from "../../src/agence/recovery-inspector.mjs";

const identity = {
  actorId: "member-1",
  idempotencyKey: "idem-001",
  taskId: "task-001",
  requestFingerprint: "a".repeat(64)
};

function event(eventType, overrides = {}) {
  return {
    record: {
      event_type: eventType,
      task_id: identity.taskId,
      actor_id: identity.actorId,
      request_fingerprint: identity.requestFingerprint,
      ...(eventType === "agence.task.terminal" ? { result: { status: "COMPLETED" } } : {}),
      ...overrides
    },
    sequence: eventType === "agence.task.accepted" ? 1 : 2
  };
}

function store(records = {}, integrity = { valid: true, event_count: 2, head_hash: "f".repeat(64) }) {
  return {
    async getById(key) { return records[key] ?? null; },
    async verifyChain() { return integrity; }
  };
}

const prefix = `task:${identity.actorId}:${identity.idempotencyKey}`;

test("reports missing task claims without proposing redispatch", async () => {
  const result = await inspectTaskRecovery({ auditStore: store(), ...identity });
  assert.equal(result.status, "NOT_FOUND");
  assert.equal(result.safe_to_redispatch, false);
  assert.equal(result.automatic_action, "NONE");
});

test("reports accepted-only task as indeterminate", async () => {
  const result = await inspectTaskRecovery({
    auditStore: store({ [`${prefix}:accepted`]: event("agence.task.accepted") }),
    ...identity
  });
  assert.equal(result.status, "ACCEPTED_ONLY_INDETERMINATE");
  assert.equal(result.safe_to_redispatch, false);
});

test("confirms a matching accepted and terminal pair", async () => {
  const result = await inspectTaskRecovery({
    auditStore: store({
      [`${prefix}:accepted`]: event("agence.task.accepted"),
      [`${prefix}:terminal`]: event("agence.task.terminal")
    }),
    ...identity
  });
  assert.equal(result.status, "TERMINAL_CONFIRMED");
  assert.equal(result.terminal_result.status, "COMPLETED");
});

test("quarantines a terminal event with no accepted claim", async () => {
  const result = await inspectTaskRecovery({
    auditStore: store({ [`${prefix}:terminal`]: event("agence.task.terminal") }),
    ...identity
  });
  assert.equal(result.status, "ORPHANED_TERMINAL");
});

test("refuses to trust events when the ledger chain is invalid", async () => {
  const result = await inspectTaskRecovery({
    auditStore: store({}, { valid: false, error: "hash mismatch" }),
    ...identity
  });
  assert.equal(result.status, "LEDGER_INTEGRITY_FAILURE");
});

test("detects a request fingerprint mismatch", async () => {
  const result = await inspectTaskRecovery({
    auditStore: store({
      [`${prefix}:accepted`]: event("agence.task.accepted", { request_fingerprint: "b".repeat(64) })
    }),
    ...identity
  });
  assert.equal(result.status, "CLAIM_MISMATCH");
});

test("rejects incomplete inspection arguments", async () => {
  const result = await inspectTaskRecovery({ auditStore: store(), actorId: "member-1" });
  assert.equal(result.status, "INVALID_REQUEST");
});
