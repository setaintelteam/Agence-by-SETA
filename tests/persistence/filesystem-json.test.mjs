import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { createFilesystemJsonAdapter } from "../../src/persistence/adapters/filesystem-json.mjs";

async function withRoot(run) {
  const rootDir = await mkdtemp(join(tmpdir(), "sf001-filesystem-"));
  try { await run(rootDir); }
  finally { await rm(rootDir, { recursive: true, force: true }); }
}

test("reopens committed data in a separate Node process", async () => withRoot(async rootDir => {
  const adapter = createFilesystemJsonAdapter({ rootDir });
  const first = await adapter.openQualificationNamespace("restart-test-001");
  await first.write("key", { value: "persisted" });
  const script = `
    import { createFilesystemJsonAdapter } from "./src/persistence/adapters/filesystem-json.mjs";
    const adapter = createFilesystemJsonAdapter({ rootDir: process.argv[1] });
    const ns = await adapter.openQualificationNamespace("restart-test-001");
    const value = await ns.read("key");
    if (value?.value !== "persisted") process.exit(7);
  `;
  const child = spawnSync(process.execPath, ["--input-type=module", "-e", script, rootDir], { cwd: process.cwd(), encoding: "utf8" });
  assert.equal(child.status, 0, child.stderr || child.stdout);
}));

test("serializes concurrent writes and prevents duplicate event replay", async () => withRoot(async rootDir => {
  const ns = await createFilesystemJsonAdapter({ rootDir }).openQualificationNamespace("concurrent-test-01");
  await Promise.all(Array.from({ length: 40 }, (_, index) => ns.write(`k-${index}`, { index })));
  const values = await Promise.all(Array.from({ length: 40 }, (_, index) => ns.read(`k-${index}`)));
  assert.deepEqual(values.map(value => value.index), Array.from({ length: 40 }, (_, index) => index));
  assert.deepEqual(await ns.appendEvent({ event_id: "event-1", sequence: 1 }), { disposition: "accepted" });
  assert.deepEqual(await ns.appendEvent({ event_id: "event-1", sequence: 1 }), { disposition: "duplicate" });
  assert.equal((await ns.readEvents()).length, 1);
}));

test("validates a transaction before commit and leaves no partial changes", async () => withRoot(async rootDir => {
  const ns = await createFilesystemJsonAdapter({ rootDir }).openQualificationNamespace("transaction-test-01");
  await ns.write("before", "stable");
  await assert.rejects(ns.transact([
    { type: "put", key: "after", value: "must-not-commit" },
    { type: "unknown", key: "bad" }
  ]), /invalid operation/);
  assert.equal(await ns.read("before"), "stable");
  assert.equal(await ns.read("after"), null);
  const result = await ns.transact([
    { type: "put", key: "after", value: "committed" },
    { type: "delete", key: "before" }
  ]);
  assert.equal(result.committed, true);
  assert.equal(await ns.read("after"), "committed");
  assert.equal(await ns.read("before"), null);
}));

test("verifies backup checksum before restoring into another namespace", async () => withRoot(async rootDir => {
  const adapter = createFilesystemJsonAdapter({ rootDir });
  const source = await adapter.openQualificationNamespace("backup-source-01");
  await source.write("payload", { stable: true });
  const backupDir = join(rootDir, "backup-artifact");
  await source.backup(backupDir);
  const target = await adapter.openQualificationNamespace("backup-target-01");
  await target.write("payload", { stable: false });
  await target.restore(backupDir);
  assert.deepEqual(await target.read("payload"), { stable: true });
  const statePath = join(backupDir, "state.json");
  await (await import("node:fs/promises")).writeFile(statePath, "{tampered");
  await assert.rejects(target.restore(backupDir), /backup integrity verification failed/);
}));

test("ignores abandoned temporary writes and preserves the last committed snapshot", async () => withRoot(async rootDir => {
  const adapter = createFilesystemJsonAdapter({ rootDir });
  const ns = await adapter.openQualificationNamespace("interrupted-test-01");
  await ns.write("committed", "yes");
  await ns.simulateInterruptedWrite();
  const reopened = await adapter.openQualificationNamespace("interrupted-test-01");
  assert.equal(await reopened.read("committed"), "yes");
}));


test("runs the integrated qualification suite against the filesystem adapter", async () => withRoot(async rootDir => {
  const { runPersistenceQualification } = await import("../../src/persistence/qualification-harness.mjs");
  const adapter = createFilesystemJsonAdapter({ rootDir });
  const report = await runPersistenceQualification(adapter, { runId: "integrated-sf001-01" });
  assert.equal(report.status, "incomplete");
  assert.equal(report.summary.passed, 8);
  assert.equal(report.summary.failed, 0);
  assert.equal(report.summary.skipped, 4);
  assert.equal(report.checks.find(check => check.id === "SFQ-002").status, "passed");
  assert.equal(report.checks.find(check => check.id === "SFQ-004").status, "passed");
  assert.equal(report.checks.find(check => check.id === "SFQ-006").status, "passed");
  assert.equal(report.checks.find(check => check.id === "SFQ-007").status, "passed");
}));
