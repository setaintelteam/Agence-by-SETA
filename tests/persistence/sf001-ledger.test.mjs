import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createSf001Ledger } from "../../src/persistence/sf001-ledger.mjs";

function createStore(seed = []) {
  const entries = structuredClone(seed);
  return {
    async readEntries() { return structuredClone(entries); },
    async appendEntry(entry) {
      // Test store models the atomic append contract in one process.
      entries.push(structuredClone(entry));
    },
    entries
  };
}

function fixedClock() {
  let tick = 0;
  return () => new Date(Date.UTC(2026, 11, 10, 12, 0, tick++));
}

test("appends a sequential hash chain and verifies its head", async () => {
  const store = createStore();
  const ledger = createSf001Ledger({ store, clock: fixedClock() });
  const first = await ledger.append({ event_id: "evt-001", payload: { z: 3, a: "one" } });
  const second = await ledger.append({ event_id: "evt-002", payload: { value: 2 } });
  assert.equal(first.disposition, "accepted");
  assert.equal(second.entry.sequence, 2);
  assert.equal(second.entry.previous_hash, first.entry.hash);
  assert.equal((await ledger.verify()).status, "valid");
  assert.equal((await ledger.verify()).entry_count, 2);
});

test("canonical payload key ordering produces the same idempotent event", async () => {
  const store = createStore();
  const ledger = createSf001Ledger({ store, clock: fixedClock() });
  const first = await ledger.append({ event_id: "same-event", payload: { b: 2, a: 1 } });
  const replay = await ledger.append({ event_id: "same-event", payload: { a: 1, b: 2 } });
  assert.equal(first.entry.hash, replay.entry.hash);
  assert.equal(replay.disposition, "duplicate");
  assert.equal(store.entries.length, 1);
});

test("rejects event ID reuse when the payload differs", async () => {
  const ledger = createSf001Ledger({ store: createStore(), clock: fixedClock() });
  await ledger.append({ event_id: "immutable-id", payload: { amount: 10 } });
  await assert.rejects(
    ledger.append({ event_id: "immutable-id", payload: { amount: 11 } }),
    /different payload/
  );
});

test("serializes concurrent appends within one ledger instance", async () => {
  const store = createStore();
  const ledger = createSf001Ledger({ store, clock: fixedClock() });
  const results = await Promise.all(Array.from({ length: 25 }, (_, i) =>
    ledger.append({ event_id: `concurrent-${i}`, payload: { ordinal: i } })
  ));
  assert.equal(results.length, 25);
  assert.deepEqual((await ledger.readAll()).map(entry => entry.sequence), Array.from({ length: 25 }, (_, i) => i + 1));
  assert.equal((await ledger.verify()).entry_count, 25);
});

test("rejects non-JSON payload values before writing", async () => {
  const store = createStore();
  const ledger = createSf001Ledger({ store, clock: fixedClock() });
  await assert.rejects(ledger.append({ event_id: "nan", payload: { value: Number.NaN } }), /finite/);
  await assert.rejects(ledger.append({ event_id: "undefined", payload: { value: undefined } }), /undefined/);
  await assert.rejects(ledger.append({ event_id: "date", payload: { value: new Date() } }), /plain records/);
  assert.equal(store.entries.length, 0);
});

test("detects modified entries and broken hash chains", async () => {
  const store = createStore();
  const ledger = createSf001Ledger({ store, clock: fixedClock() });
  await ledger.append({ event_id: "integrity-event", payload: { state: "original" } });
  store.entries[0].payload.state = "altered";
  await assert.rejects(ledger.verify(), /hash mismatch/);
});

test("exports a verifiable bundle and imports it into an empty ledger", async () => {
  const sourceStore = createStore();
  const source = createSf001Ledger({ store: sourceStore, clock: fixedClock() });
  await source.append({ event_id: "export-1", payload: { balance_minor: 1250 } });
  await source.append({ event_id: "export-2", payload: { balance_minor: 900 } });
  const bundle = await source.exportBundle();

  const target = createSf001Ledger({ store: createStore(), clock: fixedClock() });
  const imported = await target.importBundle(bundle);
  assert.equal(imported.imported, 2);
  assert.deepEqual(await target.readAll(), await source.readAll());
  assert.equal((await target.verify()).head_hash, bundle.head_hash);
});

test("rejects a tampered export bundle before import", async () => {
  const source = createSf001Ledger({ store: createStore(), clock: fixedClock() });
  await source.append({ event_id: "tamper-source", payload: { safe: true } });
  const bundle = await source.exportBundle();
  bundle.entries[0].payload.safe = false;
  const targetStore = createStore();
  const target = createSf001Ledger({ store: targetStore, clock: fixedClock() });
  await assert.rejects(target.importBundle(bundle), /checksum mismatch/);
  assert.equal(targetStore.entries.length, 0);
});

test("requires an empty target for bundle import", async () => {
  const source = createSf001Ledger({ store: createStore(), clock: fixedClock() });
  await source.append({ event_id: "source-only", payload: { ok: true } });
  const targetStore = createStore();
  const target = createSf001Ledger({ store: targetStore, clock: fixedClock() });
  await target.append({ event_id: "target-existing", payload: { local: true } });
  await assert.rejects(target.importBundle(await source.exportBundle()), /empty target ledger/);
});

test("rejects unexpected ledger entry fields", async () => {
  const store = createStore();
  const ledger = createSf001Ledger({ store, clock: fixedClock() });
  await ledger.append({ event_id: "strict-entry", payload: { accepted: true } });
  store.entries[0].unrecognized = "not part of the format";
  await assert.rejects(ledger.verify(), /invalid ledger entry/);
});

test("rejects duplicate event IDs already present in imported storage", async () => {
  const store = createStore();
  const ledger = createSf001Ledger({ store, clock: fixedClock() });
  await ledger.append({ event_id: "unique-entry", payload: { value: 1 } });
  const first = store.entries[0];
  const body = {
    format: first.format,
    version: first.version,
    sequence: 2,
    event_id: first.event_id,
    recorded_at: first.recorded_at,
    previous_hash: first.hash,
    payload: first.payload
  };
  const canonical = JSON.stringify(Object.fromEntries(Object.entries(body).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)));
  const duplicate = { ...body, hash: createHash("sha256").update(canonical, "utf8").digest("hex") };
  store.entries.push(duplicate);
  await assert.rejects(ledger.verify(), /duplicate event_id/);
});
