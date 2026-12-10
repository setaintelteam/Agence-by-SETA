import test from "node:test";
import assert from "node:assert/strict";
import { createSf001Ledger } from "../../src/persistence/sf001-ledger.mjs";
import { createSf001IntegrityCheckpoint } from "../../src/persistence/sf001-checkpoint.mjs";

function createStore() {
  const entries = [];
  return {
    entries,
    async readEntries() { return structuredClone(entries); },
    async appendEntry(entry) { entries.push(structuredClone(entry)); }
  };
}

function createCheckpointStore() {
  let checkpoint = null;
  return {
    async read() { return checkpoint === null ? null : structuredClone(checkpoint); },
    async write(value) { checkpoint = structuredClone(value); }
  };
}

test("records and verifies a checkpoint retained outside the ledger store", async () => {
  const ledger = createSf001Ledger({ store: createStore() });
  const checkpointStore = createCheckpointStore();
  const checkpoints = createSf001IntegrityCheckpoint({ ledger, checkpointStore });
  await ledger.append({ event_id: "checkpoint-001", payload: { value: 1 } });
  const recorded = await checkpoints.record();
  assert.equal(recorded.sequence, 1);
  assert.equal((await checkpoints.verify()).status, "valid");
  await ledger.append({ event_id: "checkpoint-002", payload: { value: 2 } });
  const later = await checkpoints.verify();
  assert.equal(later.status, "valid");
  assert.equal(later.checkpoint_is_current_head, false);
});

test("detects ledger truncation below an independently retained checkpoint", async () => {
  const store = createStore();
  const ledger = createSf001Ledger({ store });
  const checkpoints = createSf001IntegrityCheckpoint({
    ledger,
    checkpointStore: createCheckpointStore()
  });
  await ledger.append({ event_id: "rollback-001", payload: { value: 1 } });
  await ledger.append({ event_id: "rollback-002", payload: { value: 2 } });
  await checkpoints.record();
  store.entries.pop();
  assert.equal((await checkpoints.verify()).status, "rollback_detected");
});

test("refuses to move an existing checkpoint backwards", async () => {
  const store = createStore();
  const ledger = createSf001Ledger({ store });
  const checkpoints = createSf001IntegrityCheckpoint({
    ledger,
    checkpointStore: createCheckpointStore()
  });
  await ledger.append({ event_id: "monotonic-001", payload: { value: 1 } });
  await checkpoints.record();
  store.entries.pop();
  await assert.rejects(checkpoints.record(), /backwards/);
});

test("reports missing checkpoint without claiming integrity anchoring", async () => {
  const ledger = createSf001Ledger({ store: createStore() });
  const checkpoints = createSf001IntegrityCheckpoint({
    ledger,
    checkpointStore: createCheckpointStore()
  });
  assert.equal((await checkpoints.verify()).status, "missing");
});


test("rejects malformed or inconsistent checkpoint records", async () => {
  const ledger = createSf001Ledger({ store: createStore() });
  let stored = {
    format: "SF-001-INDEPENDENT-CHECKPOINT-001",
    ledger_format: "SF-001-LEDGER-001",
    sequence: 1,
    head_hash: "a".repeat(64),
    entry_count: 0
  };
  const checkpoints = createSf001IntegrityCheckpoint({
    ledger,
    checkpointStore: {
      async read() { return structuredClone(stored); },
      async write(value) { stored = structuredClone(value); }
    }
  });
  assert.equal((await checkpoints.verify()).status, "invalid");
  await assert.rejects(checkpoints.record(), /malformed/);
});


test("refuses to create a checkpoint from a corrupted ledger", async () => {
  const store = createStore();
  const ledger = createSf001Ledger({ store });
  const checkpoints = createSf001IntegrityCheckpoint({
    ledger,
    checkpointStore: createCheckpointStore()
  });
  await ledger.append({ event_id: "corrupt-before-checkpoint", payload: { value: 1 } });
  store.entries[0].payload.value = 999;
  await assert.rejects(checkpoints.record(), /invalid SF-001 ledger/);
});

test("reports current ledger corruption even when the checkpointed head remains present", async () => {
  const store = createStore();
  const ledger = createSf001Ledger({ store });
  const checkpoints = createSf001IntegrityCheckpoint({
    ledger,
    checkpointStore: createCheckpointStore()
  });
  await ledger.append({ event_id: "corrupt-after-checkpoint", payload: { value: 1 } });
  await checkpoints.record();
  store.entries[0].payload.value = 999;
  const result = await checkpoints.verify();
  assert.equal(result.status, "ledger_invalid");
});
