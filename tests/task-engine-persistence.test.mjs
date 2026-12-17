import test from "node:test";
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, writeSync, closeSync, mkdirSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runTaskGraphPersistent, loadTaskCheckpoint, saveTaskCheckpoint, inspectTaskCheckpointTemps } from "../src/books/task-engine-persistence.mjs";
import { runTaskGraph } from "../src/books/task-engine.mjs";
import { sha256 } from "../src/books/computation-replay.mjs";
import { readFileSync as read } from "node:fs";
import { executeWorksheetReplay as awaitlessReplay } from "../src/books/computation-replay.mjs";

const worksheet = JSON.parse(read(new URL("../examples/arithmetic-worksheets/engagement-rate-1.0.0.json", import.meta.url), "utf8"));
const provenance = { created_at: "2026-12-12T18:00:00-05:00", recorded_by: "Sprint 010 persistence test" };
const bounds = { max_seconds: 5, max_steps: 100 };
const task = {
  task_id: "task-persist", idempotency_key: "persist-key-001", depends_on: [], worksheet,
  inputs: { impressions: 1000, reactions: 80, comments: 10, shares: 10 },
  expected_output: { output_name: "engagement_rate", value: 10, unit: "percent", precision: 2 },
  resource_bounds: bounds, provenance
};

test("preserves the previous checkpoint and removes temp files after create, write, close, and rename failures", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-checkpoint-fault-"));
  const checkpointPath = join(dir, "run.json");
  const originalPayload = { graph_sha256: "a".repeat(64), completed: [], idempotency: [] };
  const replacementPayload = { ...originalPayload, marker: "replacement" };
  try {
    saveTaskCheckpoint(checkpointPath, originalPayload);
    const originalBytes = readFileSync(checkpointPath, "utf8");

    assert.throws(() => saveTaskCheckpoint(checkpointPath, replacementPayload, {
      openSync() { throw new Error("injected temp create failure"); }
    }), /injected temp create failure/);
    assert.equal(readFileSync(checkpointPath, "utf8"), originalBytes);
    assert.deepEqual(readdirSync(dir), ["run.json"]);

    assert.throws(() => saveTaskCheckpoint(checkpointPath, replacementPayload, {
      writeSync(fd, buffer, offset, length, position) {
        writeSync(fd, buffer, offset, Math.min(8, length), position);
        throw new Error("injected write failure");
      }
    }), /injected write failure/);
    assert.equal(readFileSync(checkpointPath, "utf8"), originalBytes);
    assert.deepEqual(readdirSync(dir), ["run.json"]);

    assert.throws(() => saveTaskCheckpoint(checkpointPath, replacementPayload, {
      closeSync(fd) {
        closeSync(fd);
        throw new Error("injected close failure");
      }
    }), /injected close failure/);
    assert.equal(readFileSync(checkpointPath, "utf8"), originalBytes);
    assert.deepEqual(readdirSync(dir), ["run.json"]);

    assert.throws(() => saveTaskCheckpoint(checkpointPath, replacementPayload, {
      renameSync() { throw new Error("injected rename failure"); }
    }), /injected rename failure/);
    assert.equal(readFileSync(checkpointPath, "utf8"), originalBytes);
    assert.deepEqual(readdirSync(dir), ["run.json"]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("preserves the previous checkpoint after a simulated write interruption before rename", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-checkpoint-interrupt-"));
  const checkpointPath = join(dir, "run.json");
  const originalPayload = { graph_sha256: "b".repeat(64), completed: [], idempotency: [] };
  try {
    saveTaskCheckpoint(checkpointPath, originalPayload);
    const originalBytes = readFileSync(checkpointPath, "utf8");
    assert.throws(() => saveTaskCheckpoint(checkpointPath, { ...originalPayload, marker: "interrupted" }, {
      writeSync() { throw new Error("simulated process interruption during temp write"); }
    }), /simulated process interruption/);
    assert.equal(readFileSync(checkpointPath, "utf8"), originalBytes);
    assert.deepEqual(readdirSync(dir), ["run.json"]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});


test("child exit before rename preserves destination and leaves an orphan temp file", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-checkpoint-crash-before-"));
  const checkpointPath = join(dir, "run.json");
  const originalPayload = { graph_sha256: "c".repeat(64), completed: [], idempotency: [] };
  const replacementPayload = { ...originalPayload, marker: "replacement-before-rename" };
  const childFixture = new URL("./fixtures/checkpoint-crash-child.mjs", import.meta.url);
  try {
    saveTaskCheckpoint(checkpointPath, originalPayload);
    const originalBytes = readFileSync(checkpointPath, "utf8");
    const child = spawnSync(process.execPath, [fileURLToPath(childFixture), checkpointPath, JSON.stringify(replacementPayload), "exit-before-rename"], { encoding: "utf8" });
    assert.equal(child.status, 73, child.stderr);
    assert.equal(readFileSync(checkpointPath, "utf8"), originalBytes);
    const leftovers = readdirSync(dir);
    assert.equal(leftovers.length, 2);
    assert.ok(leftovers.some((name) => name.endsWith(".tmp")));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("child exit immediately after rename leaves a complete replacement checkpoint", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-checkpoint-crash-after-"));
  const checkpointPath = join(dir, "run.json");
  const originalPayload = { graph_sha256: "d".repeat(64), completed: [], idempotency: [] };
  const replacementPayload = { ...originalPayload, marker: "replacement-after-rename" };
  const childFixture = new URL("./fixtures/checkpoint-crash-child.mjs", import.meta.url);
  try {
    saveTaskCheckpoint(checkpointPath, originalPayload);
    const child = spawnSync(process.execPath, [fileURLToPath(childFixture), checkpointPath, JSON.stringify(replacementPayload), "exit-after-rename"], { encoding: "utf8" });
    assert.equal(child.status, 74, child.stderr);
    const stored = JSON.parse(readFileSync(checkpointPath, "utf8"));
    assert.equal(stored.payload.marker, "replacement-after-rename");
    assert.equal(stored.payload_sha256, sha256(stored.payload));
    assert.deepEqual(readdirSync(dir), ["run.json"]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});


// A candidate may still belong to a live writer; this inventory intentionally never mutates it.
test("inventories only canonical regular checkpoint temp files without mutating them", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-checkpoint-inventory-"));
  const checkpointPath = join(dir, "run.json");
  const uuidA = "11111111-1111-4111-8111-111111111111";
  const uuidB = "22222222-2222-4222-8222-222222222222";
  const candidateA = `${checkpointPath}.${uuidA}.tmp`;
  const candidateB = `${checkpointPath}.${uuidB}.tmp`;
  const directoryLookalike = `${checkpointPath}.33333333-3333-4333-8333-333333333333.tmp`;
  const symlinkLookalike = `${checkpointPath}.44444444-4444-4444-8444-444444444444.tmp`;
  const unrelated = `${checkpointPath}.not-a-uuid.tmp`;
  try {
    writeFileSync(candidateB, "orphan-b");
    writeFileSync(candidateA, "orphan-a");
    mkdirSync(directoryLookalike);
    writeFileSync(unrelated, "not-a-candidate");
    symlinkSync(candidateA, symlinkLookalike);
    const before = readdirSync(dir).sort();
    const found = inspectTaskCheckpointTemps(checkpointPath);
    assert.deepEqual(found.map((entry) => entry.path), [candidateA, candidateB].sort());
    assert.deepEqual(found.map((entry) => entry.writer_liveness), ["unknown", "unknown"]);
    assert.deepEqual(found.map((entry) => entry.size_bytes), [8, 8]);
    assert.deepEqual(readdirSync(dir).sort(), before);
    assert.equal(readFileSync(candidateA, "utf8"), "orphan-a");
    assert.equal(readFileSync(candidateB, "utf8"), "orphan-b");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("returns an empty inventory when the checkpoint parent directory is missing", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-checkpoint-inventory-missing-"));
  try {
    assert.deepEqual(inspectTaskCheckpointTemps(join(dir, "not-created", "run.json")), []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("persists completed task and resumes without re-executing it", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-checkpoint-"));
  const checkpointPath = join(dir, "run.json");
  let executions = 0;
  try {
    const first = runTaskGraphPersistent([task], { checkpointPath, executeReplay: (request) => { executions++; return (awaitlessReplay)(request); } });
    assert.equal(first.status, "completed");
    assert.equal(executions, 1);
    const resumed = runTaskGraphPersistent([task], { checkpointPath, executeReplay: () => { throw new Error("must not rerun"); } });
    assert.equal(resumed.status, "completed");
    assert.equal(resumed.completed_count, 1);
    assert.equal(executions, 1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("rejects checkpoint tampering and graph mismatch", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-checkpoint-"));
  const checkpointPath = join(dir, "run.json");
  try {
    runTaskGraphPersistent([task], { checkpointPath });
    const parsed = JSON.parse(readFileSync(checkpointPath, "utf8"));
    parsed.payload.completed = [];
    writeFileSync(checkpointPath, JSON.stringify(parsed));
    assert.throws(() => loadTaskCheckpoint(checkpointPath, [task]), (error) => error.code === "CHECKPOINT_INTEGRITY_ERROR");
    rmSync(checkpointPath, { force: true });
    runTaskGraphPersistent([task], { checkpointPath });
    const otherGraph = [{ ...task, task_id: "task-other" }];
    const validOtherGraphEnvelope = JSON.parse(readFileSync(checkpointPath, "utf8"));
    validOtherGraphEnvelope.payload.completed = [];
    validOtherGraphEnvelope.payload.idempotency = [];
    validOtherGraphEnvelope.payload.graph_sha256 = sha256(otherGraph);
    validOtherGraphEnvelope.payload_sha256 = sha256(validOtherGraphEnvelope.payload);
    writeFileSync(checkpointPath, JSON.stringify(validOtherGraphEnvelope));
    assert.throws(
      () => loadTaskCheckpoint(checkpointPath, [task]),
      (error) => error.code === "CHECKPOINT_GRAPH_MISMATCH"
    );
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("rejects checkpoint records and idempotency entries outside the graph", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-checkpoint-"));
  const checkpointPath = join(dir, "run.json");
  try {
    runTaskGraphPersistent([task], { checkpointPath });
    const original = JSON.parse(readFileSync(checkpointPath, "utf8"));
    const invalidRecord = structuredClone(original);
    invalidRecord.payload.completed[0].idempotency_key = "different-key-001";
    invalidRecord.payload_sha256 = sha256(invalidRecord.payload);
    writeFileSync(checkpointPath, JSON.stringify(invalidRecord));
    assert.throws(
      () => loadTaskCheckpoint(checkpointPath, [task]),
      /invalid, duplicate, unknown, or non-matching completed task/
    );

    const invalidKey = structuredClone(original);
    invalidKey.payload.idempotency[0][0] = "unknown-key-001";
    invalidKey.payload_sha256 = sha256(invalidKey.payload);
    writeFileSync(checkpointPath, JSON.stringify(invalidKey));
    assert.throws(
      () => loadTaskCheckpoint(checkpointPath, [task]),
      /malformed or duplicate idempotency entry/
    );
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("retries only allowlisted transient errors and caps attempts", () => {
  let attempts = 0;
  const result = runTaskGraph([task], { maxAttempts: 3, executeReplay: (request) => {
    attempts++;
    if (attempts < 3) { const error = new Error("transient"); error.code = "TRANSIENT_EXECUTION_ERROR"; throw error; }
    return awaitlessReplay(request);
  } });
  assert.equal(result.status, "completed");
  assert.equal(attempts, 3);
  assert.equal(result.results[0].attempts, 3);
  assert.throws(() => runTaskGraph([task], { maxAttempts: 4 }), /1 to 3/);
});
