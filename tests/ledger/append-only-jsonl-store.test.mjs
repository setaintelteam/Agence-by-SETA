import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAppendOnlyJsonlStore } from "../../src/ledger/append-only-jsonl-store.mjs";

async function withLedger(run) {
  const directory = await mkdtemp(join(tmpdir(), "sf001-ledger-"));
  const filePath = join(directory, "events.jsonl");
  try {
    await run({ filePath, directory });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test("SF-001 appends locally synchronized ordered events and verifies the hash chain", async () => {
  await withLedger(async ({ filePath }) => {
    const store = createAppendOnlyJsonlStore({
      filePath,
      clock: () => new Date("2026-12-09T21:00:00.000Z")
    });
    const first = await store.append({ command_id: "C-1", execution: "NOT_EXECUTED" }, { idempotencyKey: "C-1" });
    const second = await store.append({ command_id: "C-2" }, { idempotencyKey: "C-2" });

    assert.equal(first.sequence, 1);
    assert.equal(second.sequence, 2);
    assert.equal(second.previous_hash, first.hash);
    assert.deepEqual(await store.verifyChain(), {
      valid: true,
      event_count: 2,
      head_hash: second.hash
    });
    assert.equal((await store.getById("C-2")).record.command_id, "C-2");
    assert.equal((await store.list()).length, 2);
    assert.equal((await readFile(filePath, "utf8")).endsWith("\n"), true);
  });
});

test("SF-001 rejects duplicate idempotency keys", async () => {
  await withLedger(async ({ filePath }) => {
    const store = createAppendOnlyJsonlStore({ filePath });
    await store.append({ command_id: "C-1" }, { idempotencyKey: "C-1" });
    await assert.rejects(
      store.append({ command_id: "C-1" }, { idempotencyKey: "C-1" }),
      error => error.code === "DUPLICATE_RECORD"
    );
    assert.equal((await store.list()).length, 1);
  });
});

test("SF-001 serializes concurrent appends from one store instance", async () => {
  await withLedger(async ({ filePath }) => {
    const store = createAppendOnlyJsonlStore({ filePath });
    await Promise.all(Array.from({ length: 12 }, (_, index) =>
      store.append({ command_id: `C-${index}` }, { idempotencyKey: `C-${index}` })
    ));
    const events = await store.list();
    assert.equal(events.length, 12);
    assert.deepEqual(events.map(event => event.sequence), Array.from({ length: 12 }, (_, i) => i + 1));
    assert.equal((await store.verifyChain()).valid, true);
  });
});

test("SF-001 detects modified ledger records", async () => {
  await withLedger(async ({ filePath }) => {
    const store = createAppendOnlyJsonlStore({ filePath });
    await store.append({ command_id: "C-1", action: "safe" }, { idempotencyKey: "C-1" });
    const [event] = JSON.parse(`[${(await readFile(filePath, "utf8")).trim()}]`);
    event.record.action = "tampered";
    await writeFile(filePath, `${JSON.stringify(event)}\n`, "utf8");
    const verification = await store.verifyChain();
    assert.equal(verification.valid, false);
    assert.match(verification.error, /hash mismatch/);
    await assert.rejects(store.append({ command_id: "C-2" }, { idempotencyKey: "C-2" }), /hash mismatch/);
  });
});
