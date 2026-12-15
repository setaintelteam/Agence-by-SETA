import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { createAuditEventLedger, auditPayloadDigest } from "../audit/audit-event-ledger.mjs";
import { runTaskGraphPersistent, loadTaskCheckpoint } from "../books/task-engine-persistence.mjs";

const schema = JSON.parse(readFileSync(new URL("../../schemas/audit-event/1.0.0.schema.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validateEvent = ajv.compile(schema);

function assertTestAuthorization(record) {
  if (!record || record.decision !== "TEST_ONLY" || record.mode !== "test"
    || record.execution_authorized !== false || typeof record.decision_ref !== "string"
    || record.decision_ref.length < 8) {
    const error = new Error("Explicit TEST_ONLY authorization record required; live authorization is not supported");
    error.code = "TEST_ONLY_AUTHORIZATION_REQUIRED";
    throw error;
  }
}

function eventId(projectId, taskId, type, sequence) {
  const safe = (value) => String(value).replace(/[^A-Za-z0-9._:-]/g, "-").slice(0, 40);
  return "EVT-" + safe(projectId) + "-" + safe(taskId || "PROJECT") + "-" + type.replace(/[^A-Za-z0-9._:-]/g, "-") + "-" + sequence;
}

export function runTaskGraphWithAudit(tasks, options = {}) {
  assertTestAuthorization(options.testAuthorization);
  if (typeof options.checkpointPath !== "string" || !options.checkpointPath) {
    throw new TypeError("checkpointPath is required");
  }
  const projectId = options.projectId ?? "SETA-LOCAL-TEST";
  const correlationId = options.correlationId ?? "CORR-LOCAL-TEST-001";
  const actorRef = options.actorRef ?? "agence.local.test";
  const now = typeof options.now === "function" ? options.now : () => new Date();
  const checkpoint = loadTaskCheckpoint(options.checkpointPath, tasks);
  const completedIds = new Set(checkpoint.completed.map((record) => record.task_id));
  const ledger = createAuditEventLedger({ validateEvent, maxEvents: options.maxEvents ?? 10000 });
  let sequence = 0;
  const aggregateVersions = new Map();

  function append(type, taskId, payload, decisionRef) {
    sequence += 1;
    const aggregateKey = taskId ? projectId + ":" + taskId : projectId;
    const aggregateVersion = (aggregateVersions.get(aggregateKey) ?? 0) + 1;
    const eventPayload = structuredClone(payload);
    const event = {
      event_version: "1.0.0",
      event_id: eventId(projectId, taskId, type, sequence),
      event_type: type,
      occurred_at: now().toISOString(),
      actor_type: "system",
      actor_ref: actorRef,
      project_id: projectId,
      ...(taskId ? { task_id: taskId } : {}),
      correlation_id: correlationId,
      sequence,
      aggregate_version: aggregateVersion,
      authorization_decision_ref: decisionRef,
      event_payload: eventPayload,
      evidence_refs: [],
      payload_digest: auditPayloadDigest(eventPayload)
    };
    ledger.append(event);
    aggregateVersions.set(aggregateKey, aggregateVersion);
  }

  append("authorization.evaluated", null, {
    decision: "TEST_ONLY",
    mode: "test",
    execution_status: "NOT_DISPATCHED"
  }, options.testAuthorization.decision_ref);

  for (const task of tasks) {
    append("task.created", task.task_id, { status: "ACCEPTED_FOR_LOCAL_TEST" }, options.testAuthorization.decision_ref);
    if (completedIds.has(task.task_id)) {
      append("task.completed", task.task_id, { status: "REPLAYED_MATCH", restored_from_checkpoint: true }, options.testAuthorization.decision_ref);
    }
  }

  const result = runTaskGraphPersistent(tasks, {
    ...options,
    onTaskComplete(record) {
      append(record.status === "REPLAYED_MATCH" ? "task.completed" : "task.failed", record.task_id, {
        status: record.status,
        attempts: record.attempts,
        execution_status: "LOCAL_TEST_ONLY"
      }, options.testAuthorization.decision_ref);
      options.onTaskComplete?.(record);
    }
  });

  if (result.status !== "completed") {
    append(result.status === "cancelled" ? "task.cancelled" : "task.failed", null, {
      status: result.status,
      completed_count: result.completed_count
    }, options.testAuthorization.decision_ref);
  }
  return Object.freeze({
    ...result,
    audit_events: ledger.list(),
    audit_event_count: ledger.size,
    audit_storage: "process-memory-only",
    checkpoint_storage: "local-single-writer-json",
    external_dispatch: false,
    execution_mode: "TEST_ONLY"
  });
}
