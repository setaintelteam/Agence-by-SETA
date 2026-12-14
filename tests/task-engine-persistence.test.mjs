import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runTaskGraphPersistent, loadTaskCheckpoint, saveTaskCheckpoint } from "../src/books/task-engine-persistence.mjs";
import { runTaskGraph } from "../src/books/task-engine.mjs";
import { sha256 } from "../src/books/computation-replay.mjs";
import { readFileSync as read } from "node:fs";

const worksheet = JSON.parse(read(new URL("../examples/arithmetic-worksheets/engagement-rate-1.0.0.json", import.meta.url), "utf8"));
const provenance = { created_at: "2026-12-12T18:00:00-05:00", recorded_by: "Sprint 010 persistence test" };
const bounds = { max_seconds: 5, max_steps: 100 };
const task = {
  task_id: "task-persist", idempotency_key: "persist-key-001", depends_on: [], worksheet,
  inputs: { impressions: 1000, reactions: 80, comments: 10, shares: 10 },
  expected_output: { output_name: "engagement_rate", value: 10, unit: "percent", precision: 2 },
  resource_bounds: bounds, provenance
};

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


test("cleans temporary checkpoint after an injected write failure and preserves prior checkpoint", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-checkpoint-write-fault-"));
  const checkpointPath = join(dir, "run.json");
  const initialPayload = { graph_sha256: sha256([task]), completed: [], idempotency: [] };
  let tempPath;
  try {
    saveTaskCheckpoint(checkpointPath, initialPayload);
    const before = readFileSync(checkpointPath, "utf8");
    const fsOps = {
      mkdirSync,
      existsSync,
      writeFileSync(path, data, options) { tempPath = path; writeFileSync(path, data.slice(0, 5), options); throw new Error("INJECTED_WRITE_FAILURE"); },
      renameSync,
      unlinkSync
    };
    assert.throws(() => saveTaskCheckpoint(checkpointPath, { ...initialPayload, completed: [] }, { fsOps }), /INJECTED_WRITE_FAILURE/);
    assert.equal(readFileSync(checkpointPath, "utf8"), before);
    assert.equal(existsSync(tempPath), false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("cleans temporary checkpoint after an injected rename failure and preserves prior checkpoint", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-checkpoint-rename-fault-"));
  const checkpointPath = join(dir, "run.json");
  const initialPayload = { graph_sha256: sha256([task]), completed: [], idempotency: [] };
  let tempPath;
  try {
    saveTaskCheckpoint(checkpointPath, initialPayload);
    const before = readFileSync(checkpointPath, "utf8");
    const fsOps = {
      mkdirSync,
      existsSync,
      writeFileSync(path, data, options) { tempPath = path; writeFileSync(path, data, options); },
      renameSync() { throw new Error("INJECTED_RENAME_FAILURE"); },
      unlinkSync
    };
    assert.throws(() => saveTaskCheckpoint(checkpointPath, { ...initialPayload, completed: [] }, { fsOps }), /INJECTED_RENAME_FAILURE/);
    assert.equal(readFileSync(checkpointPath, "utf8"), before);
    assert.equal(existsSync(tempPath), false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});


test("ignores an orphaned temporary file after an interrupted checkpoint replacement", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-checkpoint-interrupted-"));
  const checkpointPath = join(dir, "run.json");
  const payload = { graph_sha256: sha256([task]), completed: [], idempotency: [] };
  const orphanPath = `${checkpointPath}.interrupted.tmp`;
  try {
    saveTaskCheckpoint(checkpointPath, payload);
    writeFileSync(orphanPath, "{partial");
    const loaded = loadTaskCheckpoint(checkpointPath, [task]);
    assert.equal(loaded.graph_sha256, payload.graph_sha256);
    assert.deepEqual(loaded.completed, []);
    assert.equal(existsSync(orphanPath), true);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

import { executeWorksheetReplay as awaitlessReplay } from "../src/books/computation-replay.mjs";
