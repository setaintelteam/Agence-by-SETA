import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAppendOnlyJsonlStore } from "../../src/ledger/append-only-jsonl-store.mjs";

async function withLedger(run) {
  const directory = await mkdtemp(join(tmpdir(), "sf001-qualification-"));
  const filePath = join(directory, "events.jsonl");
  try { await run(filePath); } finally { await rm(directory, { recursive: true, force: true }); }
}

test("SF-001 verifies recovery after constructing a new store instance", async () => {
  await withLedger(async filePath => {
    const firstStore = createAppendOnlyJsonlStore({ filePath });
    await firstStore.append({ event: "one" }, { idempotencyKey: "one" });
    const secondStore = createAppendOnlyJsonlStore({ filePath });
    await secondStore.append({ event: "two" }, { idempotencyKey: "two" });
    assert.deepEqual((await secondStore.list()).map(item => item.sequence), [1, 2]);
    assert.equal((await secondStore.verifyChain()).valid, true);
  });
});

test("SF-001 rejects a truncated final JSONL record", async () => {
  await withLedger(async filePath => {
    const store = createAppendOnlyJsonlStore({ filePath });
    await store.append({ event: "one" }, { idempotencyKey: "one" });
    const source = await readFile(filePath, "utf8");
    await writeFile(filePath, source.trimEnd(), "utf8");
    assert.equal((await store.verifyChain()).valid, false);
    await assert.rejects(store.append({ event: "two" }, { idempotencyKey: "two" }), /incomplete final line/);
  });
});

test("SF-001 hash commits to idempotency metadata, not only record payload", async () => {
  await withLedger(async filePath => {
    const store = createAppendOnlyJsonlStore({ filePath });
    await store.append({ event: "one" }, { idempotencyKey: "original-key" });
    const event = JSON.parse((await readFile(filePath, "utf8")).trim());
    event.idempotency_key = "rewritten-key";
    await writeFile(filePath, JSON.stringify(event) + "\n", "utf8");
    const result = await store.verifyChain();
    assert.equal(result.valid, false);
    assert.match(result.error, /hash mismatch/);
  });
});

test("SF-001 append fails closed when an existing ledger is malformed", async () => {
  await withLedger(async filePath => {
    await writeFile(filePath, "{not-json}\n", "utf8");
    const store = createAppendOnlyJsonlStore({ filePath });
    await assert.rejects(store.append({ event: "new" }, { idempotencyKey: "new" }), /invalid JSON/);
  });
});
