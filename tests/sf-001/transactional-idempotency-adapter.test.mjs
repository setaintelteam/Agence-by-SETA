import test from "node:test";
import assert from "node:assert/strict";
import { commitIdempotencyLifecycleTransition } from "../../src/sf-001/transactional-idempotency-adapter.mjs";

const digest = `sha256:${"a".repeat(64)}`;
const command = Object.freeze({
  operationId: "op-001",
  namespaceId: "tenant-a",
  idempotencyKeyDigest: digest,
  requestFingerprint: digest,
  transition: "completed",
  priorState: "in_progress",
  state: "completed",
  auditCorrelationId: "corr-001"
});
const auditEvent = Object.freeze({
  event_type: "idempotency_lifecycle_transition_recorded",
  namespace_id: "tenant-a",
  idempotency_key_digest: digest,
  request_fingerprint: digest,
  transition: "completed",
  prior_state: "in_progress",
  state: "completed",
  audit_correlation_id: "corr-001",
  execution_authorized: false
});

function fakeAtomicAdapter({ failAt } = {}) {
  const state = { records: [], events: [] };
  return {
    state,
    async commitLifecycleTransition(batch) {
      // Stage changes off to the side; publish both collections together.
      const next = structuredClone(state);
      if (failAt === "before-commit") {
        return { status: "rejected", code: "storage_unavailable", noSideEffects: true };
      }
      next.records.push(batch.idempotencyMutation);
      next.events.push(batch.auditEvent);
      if (failAt === "after-commit") {
        state.records = next.records;
        state.events = next.events;
        return { status: "outcome_unknown", operationId: batch.operationId };
      }
      state.records = next.records;
      state.events = next.events;
      return {
        status: "committed",
        transactionId: "fake-tx-001",
        atomic: true,
        durable: true
      };
    }
  };
}

test("delegates one mutation and its matching audit event as a single adapter call", async () => {
  const adapter = fakeAtomicAdapter();
  const receipt = await commitIdempotencyLifecycleTransition(adapter, { command, auditEvent });
  assert.equal(receipt.status, "committed");
  assert.equal(adapter.state.records.length, 1);
  assert.equal(adapter.state.events.length, 1);
  assert.equal(adapter.state.events[0].execution_authorized, false);
});

test("returns an explicit no-side-effect rejection", async () => {
  const adapter = fakeAtomicAdapter({ failAt: "before-commit" });
  const receipt = await commitIdempotencyLifecycleTransition(adapter, { command, auditEvent });
  assert.equal(receipt.status, "rejected");
  assert.equal(adapter.state.records.length, 0);
  assert.equal(adapter.state.events.length, 0);
});

test("preserves ambiguous commit outcome for reconciliation instead of retrying", async () => {
  const adapter = fakeAtomicAdapter({ failAt: "after-commit" });
  const receipt = await commitIdempotencyLifecycleTransition(adapter, { command, auditEvent });
  assert.equal(receipt.status, "outcome_unknown");
  assert.equal(adapter.state.records.length, 1);
  assert.equal(adapter.state.events.length, 1);
});

test("rejects an event that does not match the requested transition", async () => {
  const adapter = fakeAtomicAdapter();
  await assert.rejects(
    commitIdempotencyLifecycleTransition(adapter, {
      command,
      auditEvent: { ...auditEvent, state: "in_progress" }
    }),
    /does not describe/
  );
  assert.equal(adapter.state.records.length, 0);
});

test("rejects a false durability claim in a committed receipt", async () => {
  const adapter = {
    async commitLifecycleTransition() {
      return { status: "committed", transactionId: "tx", atomic: true, durable: false };
    }
  };
  await assert.rejects(
    commitIdempotencyLifecycleTransition(adapter, { command, auditEvent }),
    /atomic and durable/
  );
});

test("rejects a rejection that cannot prove no side effects", async () => {
  const adapter = {
    async commitLifecycleTransition() {
      return { status: "rejected", code: "uncertain", noSideEffects: false };
    }
  };
  await assert.rejects(
    commitIdempotencyLifecycleTransition(adapter, { command, auditEvent }),
    /prove no side effects/
  );
});

test("requires an adapter with the documented method", async () => {
  await assert.rejects(
    commitIdempotencyLifecycleTransition({}, { command, auditEvent }),
    /must be a function/
  );
});
