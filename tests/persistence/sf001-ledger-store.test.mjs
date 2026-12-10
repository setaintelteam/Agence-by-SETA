import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createFilesystemJsonAdapter } from "../../src/persistence/adapters/filesystem-json.mjs";
import { createFilesystemSf001LedgerStore } from "../../src/persistence/adapters/sf001-ledger-store.mjs";
import { createSf001Ledger } from "../../src/persistence/sf001-ledger.mjs";

async function withRoot(run) {
  const rootDir = await mkdtemp(join(tmpdir(), "sf001-ledger-store-"));
  try { await run(rootDir); }
  finally { await rm(rootDir, { recursive: true, force: true }); }
}

function clock() {
  let tick = 0;
  return () => new Date(Date.UTC(2026, 11, 10, 13, 0, tick++));
}

test("persists ledger entries and verifies them after namespace reopen", async () => withRoot(async rootDir => {
  const adapter = createFilesystemJsonAdapter({ rootDir });
  const namespace = await adapter.openQualificationNamespace("ledger-reopen-001");
  const ledger = createSf001Ledger({
    store: createFilesystemSf001LedgerStore({ namespace }),
    clock: clock()
  });
  await ledger.append({ event_id: "persist-001", payload: { total_minor: 2500 } });
  await ledger.append({ event_id: "persist-002", payload: { total_minor: 3000 } });

  const reopenedNamespace = await adapter.openQualificationNamespace("ledger-reopen-001");
  const reopenedLedger = createSf001Ledger({
    store: createFilesystemSf001LedgerStore({ namespace: reopenedNamespace }),
    clock: clock()
  });
  assert.equal((await reopenedLedger.verify()).entry_count, 2);
  assert.equal((await reopenedLedger.readAll())[1].sequence, 2);
}));

test("same-event replay is idempotent through the filesystem store", async () => withRoot(async rootDir => {
  const namespace = await createFilesystemJsonAdapter({ rootDir })
    .openQualificationNamespace("ledger-replay-001");
  const ledger = createSf001Ledger({
    store: createFilesystemSf001LedgerStore({ namespace }),
    clock: clock()
  });
  const first = await ledger.append({ event_id: "replay-001", payload: { ok: true } });
  const replay = await ledger.append({ event_id: "replay-001", payload: { ok: true } });
  assert.equal(first.disposition, "accepted");
  assert.equal(replay.disposition, "duplicate");
  assert.equal((await ledger.verify()).entry_count, 1);
}));

test("concurrent identical event replay resolves to one committed entry", async () => withRoot(async rootDir => {
  const namespace = await createFilesystemJsonAdapter({ rootDir })
    .openQualificationNamespace("ledger-replay-race-001");
  const ledgerA = createSf001Ledger({
    store: createFilesystemSf001LedgerStore({ namespace }),
    clock: () => new Date("2026-12-10T13:00:00.000Z")
  });
  const ledgerB = createSf001Ledger({
    store: createFilesystemSf001LedgerStore({ namespace }),
    clock: () => new Date("2026-12-10T13:00:00.000Z")
  });
  const results = await Promise.all([
    ledgerA.append({ event_id: "same-race-event", payload: { value: 42 } }),
    ledgerB.append({ event_id: "same-race-event", payload: { value: 42 } })
  ]);
  assert.deepEqual(results.map(result => result.disposition).sort(), ["accepted", "duplicate"]);
  assert.equal((await ledgerA.verify()).entry_count, 1);
}));

test("atomic append rejects stale heads rather than losing concurrent ledger writes", async () => withRoot(async rootDir => {
  const namespace = await createFilesystemJsonAdapter({ rootDir })
    .openQualificationNamespace("ledger-race-001");
  const storeA = createFilesystemSf001LedgerStore({ namespace });
  const storeB = createFilesystemSf001LedgerStore({ namespace });
  const ledgerA = createSf001Ledger({ store: storeA, clock: clock() });
  const ledgerB = createSf001Ledger({ store: storeB, clock: clock() });
  const outcomes = await Promise.allSettled([
    ledgerA.append({ event_id: "race-A-001", payload: { writer: "A" } }),
    ledgerB.append({ event_id: "race-B-001", payload: { writer: "B" } })
  ]);
  assert.equal(outcomes.filter(result => result.status === "fulfilled").length, 1);
  assert.equal(outcomes.filter(result => result.status === "rejected").length, 1);
  const verifier = createSf001Ledger({ store: storeA, clock: clock() });
  assert.equal((await verifier.verify()).entry_count, 1);
}));

test("separate log identifiers remain isolated", async () => withRoot(async rootDir => {
  const namespace = await createFilesystemJsonAdapter({ rootDir })
    .openQualificationNamespace("ledger-isolation-001");
  const ledgerA = createSf001Ledger({
    store: createFilesystemSf001LedgerStore({ namespace, logId: "ledger-a-001" }),
    clock: clock()
  });
  const ledgerB = createSf001Ledger({
    store: createFilesystemSf001LedgerStore({ namespace, logId: "ledger-b-001" }),
    clock: clock()
  });
  await ledgerA.append({ event_id: "isolated-A-001", payload: { side: "A" } });
  await ledgerB.append({ event_id: "isolated-B-001", payload: { side: "B" } });
  assert.equal((await ledgerA.verify()).entry_count, 1);
  assert.equal((await ledgerB.verify()).entry_count, 1);
}));


test("exports and imports a ledger through filesystem-backed stores", async () => withRoot(async rootDir => {
  const adapter = createFilesystemJsonAdapter({ rootDir });
  const sourceNamespace = await adapter.openQualificationNamespace("ledger-export-src-001");
  const source = createSf001Ledger({
    store: createFilesystemSf001LedgerStore({ namespace: sourceNamespace }),
    clock: clock()
  });
  await source.append({ event_id: "fs-export-001", payload: { amount_minor: 1234 } });
  await source.append({ event_id: "fs-export-002", payload: { amount_minor: 5678 } });

  const targetNamespace = await adapter.openQualificationNamespace("ledger-export-dst-001");
  const target = createSf001Ledger({
    store: createFilesystemSf001LedgerStore({ namespace: targetNamespace }),
    clock: clock()
  });
  const result = await target.importBundle(await source.exportBundle());
  assert.equal(result.imported, 2);
  assert.deepEqual(await target.readAll(), await source.readAll());
  assert.equal((await target.verify()).status, "valid");
}));


test("filesystem batch append validates the whole batch before committing", async () => withRoot(async rootDir => {
  const namespace = await createFilesystemJsonAdapter({ rootDir })
    .openQualificationNamespace("ledger-batch-atomic-001");
  const batch = [
    { event_id: "batch-001", sequence: 1, previous_hash: "0".repeat(64), hash: "a".repeat(64) },
    { event_id: "batch-002", sequence: 3, previous_hash: "a".repeat(64), hash: "b".repeat(64) }
  ];
  await assert.rejects(namespace.appendLogEntries("sf001-ledger-001", batch), /sequence or hash-head conflict/);
  assert.deepEqual(await namespace.readAppendOnlyLog("sf001-ledger-001"), []);
}));
