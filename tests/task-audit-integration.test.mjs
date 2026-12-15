import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { runTaskGraphWithAudit } from "../src/integration/task-audit-runner.mjs";

const worksheet = JSON.parse(await (await import("node:fs/promises")).readFile(
  new URL("../examples/arithmetic-worksheets/engagement-rate-1.0.0.json", import.meta.url), "utf8"
));
const task = {
  task_id: "task-audit-001",
  idempotency_key: "audit-integration-key-001",
  depends_on: [],
  worksheet,
  inputs: { impressions: 1000, reactions: 80, comments: 10, shares: 10 },
  expected_output: { output_name: "engagement_rate", value: 10, unit: "percent", precision: 2 },
  resource_bounds: { max_seconds: 5, max_steps: 100 },
  provenance: { created_at: "2026-12-15T09:00:00Z", recorded_by: "Sprint 028 synthetic test" }
};
const authorization = {
  decision: "TEST_ONLY",
  mode: "test",
  execution_authorized: false,
  decision_ref: "urn:seta:test:authorization:028"
};
const options = (checkpointPath, extra = {}) => ({
  checkpointPath,
  testAuthorization: authorization,
  projectId: "SETA-PROJECT-028",
  correlationId: "CORR-SPRINT-028-001",
  now: () => new Date("2026-12-15T09:00:00.000Z"),
  ...extra
});
const schema = JSON.parse(await (await import("node:fs/promises")).readFile(
  new URL("../schemas/audit-event/1.0.0.schema.json", import.meta.url), "utf8"
));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);

test("fails closed without explicit TEST_ONLY authorization and before checkpoint creation", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-task-audit-deny-"));
  const checkpointPath = join(dir, "checkpoint.json");
  try {
    assert.throws(
      () => runTaskGraphWithAudit([task], { checkpointPath }),
      (error) => error.code === "TEST_ONLY_AUTHORIZATION_REQUIRED"
    );
    assert.equal(existsSync(checkpointPath), false);
    assert.throws(
      () => runTaskGraphWithAudit([task], options(checkpointPath, {
        testAuthorization: { decision: "ALLOW", mode: "live", execution_authorized: true, decision_ref: "live-decision-001" }
      })),
      (error) => error.code === "TEST_ONLY_AUTHORIZATION_REQUIRED"
    );
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("connects task completion, checkpoint persistence, and schema-valid audit events", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-task-audit-run-"));
  const checkpointPath = join(dir, "checkpoint.json");
  try {
    const result = runTaskGraphWithAudit([task], options(checkpointPath));
    assert.equal(result.status, "completed");
    assert.equal(result.external_dispatch, false);
    assert.equal(result.execution_mode, "TEST_ONLY");
    assert.equal(result.checkpoint_storage, "local-single-writer-json");
    assert.equal(existsSync(checkpointPath), true);
    assert.deepEqual(result.audit_events.map((event) => event.event_type), [
      "authorization.evaluated", "task.created", "task.completed"
    ]);
    assert.equal(result.audit_event_count, 3);
    assert.equal(result.audit_events.every(validate), true);
    assert.equal(result.audit_events[2].event_payload.status, "REPLAYED_MATCH");
    assert.equal(result.audit_events[2].aggregate_version, 2);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("restores completed task evidence from checkpoint without re-executing the task", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-task-audit-resume-"));
  const checkpointPath = join(dir, "checkpoint.json");
  try {
    const first = runTaskGraphWithAudit([task], options(checkpointPath));
    assert.equal(first.status, "completed");
    const resumed = runTaskGraphWithAudit([task], options(checkpointPath, {
      executeReplay() { throw new Error("completed task must not be re-executed"); }
    }));
    assert.equal(resumed.status, "completed");
    assert.equal(resumed.audit_events[2].event_payload.restored_from_checkpoint, true);
    assert.equal(resumed.audit_events[2].event_payload.status, "REPLAYED_MATCH");
    assert.equal(resumed.audit_event_count, 3);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("keeps audit event ordering monotonic across multiple tasks", () => {
  const dir = mkdtempSync(join(tmpdir(), "agence-task-audit-order-"));
  const checkpointPath = join(dir, "checkpoint.json");
  const second = { ...task, task_id: "task-audit-002", idempotency_key: "audit-integration-key-002" };
  try {
    const result = runTaskGraphWithAudit([task, second], options(checkpointPath));
    assert.equal(result.status, "completed");
    assert.deepEqual(result.audit_events.map((event) => event.sequence), [1, 2, 3, 4, 5]);
    assert.equal(result.audit_events.every(validate), true);
    assert.equal(result.audit_events.filter((event) => event.event_type === "task.completed").length, 2);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
