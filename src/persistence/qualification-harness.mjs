import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const REQUIRED_METHODS = ["write", "read", "appendEvent", "readEvents", "cleanup"];

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function assertAdapter(adapter) {
  if (!isRecord(adapter) || !isRecord(adapter.metadata) ||
      typeof adapter.metadata.backend_id !== "string" ||
      typeof adapter.metadata.backend_version !== "string" ||
      typeof adapter.openQualificationNamespace !== "function") {
    throw new TypeError("adapter must provide metadata and openQualificationNamespace(runId)");
  }
  if (!isRecord(adapter.capabilities)) {
    throw new TypeError("adapter.capabilities must be an object of explicitly declared capability booleans");
  }
}

function assertNamespace(namespace) {
  for (const method of REQUIRED_METHODS) {
    if (!namespace || typeof namespace[method] !== "function") {
      throw new TypeError(`qualification namespace is missing required method: ${method}`);
    }
  }
}

async function execute(checks, id, title, operation) {
  const startedAt = new Date().toISOString();
  try {
    const evidence = await operation();
    checks.push({ id, title, status: "passed", started_at: startedAt, completed_at: new Date().toISOString(), evidence });
  } catch (error) {
    checks.push({ id, title, status: "failed", started_at: startedAt, completed_at: new Date().toISOString(), error: String(error?.message ?? error) });
  }
}

function skipped(checks, id, title, reason) {
  checks.push({ id, title, status: "skipped", reason });
}

/**
 * Runs behavioral checks only when the supplied namespace implements the
 * required operation. Capability declarations alone never produce a pass.
 */
export async function runPersistenceQualification(adapter, options = {}) {
  assertAdapter(adapter);
  const runId = options.runId;
  if (typeof runId !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(runId)) {
    throw new TypeError("runId must be 3–80 safe identifier characters");
  }

  const namespace = await adapter.openQualificationNamespace(runId);
  assertNamespace(namespace);
  const checks = [];
  const prefix = `qualification/${runId}/`;
  let backupDir;

  try {
    await execute(checks, "SFQ-001", "Write/read round trip", async () => {
      const key = `${prefix}round-trip`;
      const value = { run_id: runId, ordinal: 1, payload: "integrity-check" };
      await namespace.write(key, value);
      const actual = await namespace.read(key);
      if (JSON.stringify(actual) !== JSON.stringify(value)) throw new Error("read value did not equal written value");
      return { key, expected: value, observed: actual };
    });

    await execute(checks, "SFQ-003", "Concurrent distinct writes", async () => {
      const count = 32;
      const entries = Array.from({ length: count }, (_, index) => ({
        key: `${prefix}concurrent-${index}`,
        value: { run_id: runId, ordinal: index }
      }));
      await Promise.all(entries.map(({ key, value }) => namespace.write(key, value)));
      const observed = await Promise.all(entries.map(({ key }) => namespace.read(key)));
      const mismatches = observed.filter((value, index) => JSON.stringify(value) !== JSON.stringify(entries[index].value)).length;
      if (mismatches !== 0) throw new Error(`${mismatches} of ${count} concurrent writes did not round-trip`);
      return { attempted: count, observed: observed.length, mismatches };
    });

    await execute(checks, "SFQ-005", "Sequential event ordering", async () => {
      const eventPrefix = `${prefix}ordered-event-`;
      const count = 16;
      for (let sequence = 1; sequence <= count; sequence += 1) {
        await namespace.appendEvent({ event_id: `${eventPrefix}${sequence}`, sequence, run_id: runId });
      }
      const observed = (await namespace.readEvents()).filter(event => event.run_id === runId && event.event_id?.startsWith(eventPrefix));
      const sequences = observed.map(event => event.sequence);
      if (sequences.length !== count || sequences.some((value, index) => value !== index + 1)) {
        throw new Error(`event sequence mismatch: observed ${JSON.stringify(sequences)}`);
      }
      return { expected_count: count, observed_count: observed.length, sequences };
    });

    await execute(checks, "SFQ-008", "Idempotent event replay", async () => {
      const event = { event_id: `${prefix}idempotency-event`, sequence: 1, run_id: runId, payload: "single-effect" };
      const first = await namespace.appendEvent(event);
      const second = await namespace.appendEvent(event);
      const observed = (await namespace.readEvents()).filter(item => item.event_id === event.event_id);
      if (observed.length !== 1) throw new Error(`expected one event after replay; observed ${observed.length}`);
      if (!isRecord(first) || !isRecord(second) || first.disposition !== "accepted" || second.disposition !== "duplicate") {
        throw new Error("appendEvent must report accepted for first write and duplicate for replay");
      }
      return { first_disposition: first.disposition, replay_disposition: second.disposition, persisted_event_count: observed.length };
    });

    if (typeof namespace.reopen === "function") {
      await execute(checks, "SFQ-002", "Namespace reopen", async () => {
        const key = `${prefix}reopen-marker`;
        const expected = { run_id: runId, marker: "acknowledged-before-reopen" };
        await namespace.write(key, expected);
        const reopened = await namespace.reopen();
        const actual = await reopened.read(key);
        if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error("acknowledged value was not visible after namespace reopen");
        return { key, expected, observed: actual, scope: "adapter reopen; not host restart" };
      });
    } else skipped(checks, "SFQ-002", "Namespace reopen", "namespace.reopen() not implemented");

    if (typeof namespace.transact === "function") {
      await execute(checks, "SFQ-004", "Atomic batch transaction", async () => {
        const beforeKey = `${prefix}transaction-before`;
        const afterKey = `${prefix}transaction-after`;
        await namespace.write(beforeKey, "stable");
        await namespace.transact([{ type: "put", key: afterKey, value: "committed" }, { type: "delete", key: beforeKey }]);
        const before = await namespace.read(beforeKey);
        const after = await namespace.read(afterKey);
        if (before !== null || after !== "committed") throw new Error("transaction result did not match expected committed state");
        return { before_key_after_commit: before, after_key_after_commit: after };
      });
    } else skipped(checks, "SFQ-004", "Atomic batch transaction", "namespace.transact() not implemented");

    if (typeof namespace.backup === "function" && typeof namespace.restore === "function") {
      await execute(checks, "SFQ-006", "Backup/restore integrity", async () => {
        backupDir = await mkdtemp(join(tmpdir(), "sf001-qualification-backup-"));
        const key = `${prefix}backup-marker`;
        await namespace.write(key, { value: "before-backup" });
        const manifest = await namespace.backup(backupDir);
        await namespace.write(key, { value: "after-backup" });
        await namespace.restore(backupDir);
        const restored = await namespace.read(key);
        if (restored?.value !== "before-backup") throw new Error("restored value did not match backup snapshot");
        return { manifest, restored };
      });
    } else skipped(checks, "SFQ-006", "Backup/restore integrity", "namespace.backup() and restore() not implemented");

    if (typeof namespace.simulateInterruptedWrite === "function" && typeof namespace.reopen === "function") {
      await execute(checks, "SFQ-007", "Interrupted temporary-write recovery", async () => {
        const key = `${prefix}interruption-marker`;
        await namespace.write(key, "last-committed-value");
        const injection = await namespace.simulateInterruptedWrite();
        const reopened = await namespace.reopen();
        const actual = await reopened.read(key);
        if (actual !== "last-committed-value") throw new Error("last committed value was not preserved after interrupted temporary write");
        return { injection, preserved_value: actual, scope: "abandoned pre-rename temporary file" };
      });
    } else skipped(checks, "SFQ-007", "Interrupted temporary-write recovery", "simulateInterruptedWrite() and reopen() not implemented");

    const deferred = [
      ["SFQ-009", "Access control", "access-control test plugin not implemented"],
      ["SFQ-010", "Retention/deletion", "retention test plugin not implemented"],
      ["SFQ-011", "Export/import", "export/import test plugin not implemented"],
      ["SFQ-012", "Capacity/limits", "capacity test plugin not implemented"]
    ];
    for (const [id, title, reason] of deferred) skipped(checks, id, title, reason);
  } finally {
    try { await namespace.cleanup(prefix); }
    finally { if (backupDir) await rm(backupDir, { recursive: true, force: true }); }
  }

  const passed = checks.filter(check => check.status === "passed").length;
  const failed = checks.filter(check => check.status === "failed").length;
  const skippedCount = checks.filter(check => check.status === "skipped").length;
  return {
    report_version: "1.1.0",
    run_id: runId,
    backend: adapter.metadata,
    status: failed > 0 ? "failed" : "incomplete",
    summary: { total: checks.length, passed, failed, skipped: skippedCount },
    checks,
    limitations: [
      "No durability claim follows from this harness alone.",
      "Namespace reopen is not a host restart or power-loss test.",
      "Local backup artifacts do not establish independent/offsite backup availability.",
      "A passing local filesystem adapter run does not establish multi-process, multi-host, network, regional, encryption-at-rest, or production readiness."
    ]
  };
}
