import { createHash } from "node:crypto";
import { performance } from "node:perf_hooks";
import { runWorksheet, validateWorksheet } from "../books/arithmetic-runtime.mjs";

const MAX_EXECUTOR_STEPS = 100_000;
const RUN_ID = /^[a-z0-9][a-z0-9._-]{2,99}$/;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function canonicalize(value) {
  if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new TypeError("non_finite_value_not_canonical");
    return JSON.stringify(Object.is(value, -0) ? 0 : value);
  }
  if (Array.isArray(value)) return "[" + value.map(canonicalize).join(",") + "]";
  if (isRecord(value)) {
    const keys = Object.keys(value).sort();
    return "{" + keys.map((key) => JSON.stringify(key) + ":" + canonicalize(value[key])).join(",") + "}";
  }
  throw new TypeError("unsupported_value_for_canonicalization");
}

export function canonicalJson(value) {
  return canonicalize(value);
}

export function sha256Canonical(value) {
  return createHash("sha256").update(canonicalJson(value), "utf8").digest("hex");
}

function countExpressionNodes(expression) {
  if (!isRecord(expression)) throw new TypeError("invalid_expression_tree");
  if ("input" in expression || "value" in expression) return 1;
  if (!Array.isArray(expression.args)) throw new TypeError("invalid_expression_tree");
  return 1 + expression.args.reduce((total, child) => total + countExpressionNodes(child), 0);
}

/**
 * Replays a versioned worksheet using the allowlisted offline worksheet runtime.
 * This is bounded computation evidence, not a formal proof. The runtime's own
 * expression depth/node limits remain in force; max_steps adds a caller limit.
 */
export function replayWorksheet({
  runId, worksheet, inputs, expectedOutput, resourceBounds,
  recordedBy = "Agence local replay executor", sourceRevision
}) {
  if (typeof runId !== "string" || !RUN_ID.test(runId)) throw new TypeError("invalid_run_id");
  if (!isRecord(worksheet)) throw new TypeError("worksheet_must_be_object");
  if (!isRecord(inputs)) throw new TypeError("inputs_must_be_object");
  if (expectedOutput === undefined) throw new TypeError("expected_output_required");
  if (!isRecord(resourceBounds)) throw new TypeError("resource_bounds_required");

  const maxSeconds = resourceBounds.max_seconds;
  const maxSteps = resourceBounds.max_steps;
  if (!Number.isFinite(maxSeconds) || maxSeconds <= 0 || maxSeconds > 86_400) {
    throw new RangeError("invalid_max_seconds");
  }
  if (!Number.isSafeInteger(maxSteps) || maxSteps < 1 || maxSteps > MAX_EXECUTOR_STEPS) {
    throw new RangeError("max_steps_out_of_executor_range");
  }
  if (resourceBounds.max_memory_mb !== undefined) {
    throw new RangeError("memory_limit_enforcement_not_supported");
  }
  if (typeof recordedBy !== "string" || recordedBy.length < 1 || recordedBy.length > 200) {
    throw new TypeError("invalid_recorded_by");
  }

  validateWorksheet(worksheet);
  const stepCount = countExpressionNodes(worksheet.expression);
  if (stepCount > maxSteps) {
    return Object.freeze({
      status: "REJECTED", reason: "step_limit_exceeded",
      observed_steps: stepCount, max_steps: maxSteps
    });
  }

  const worksheetDigest = sha256Canonical(worksheet);
  const inputDigest = sha256Canonical(inputs);
  const started = performance.now();
  const result = runWorksheet(worksheet, inputs);
  const elapsedSeconds = (performance.now() - started) / 1000;
  const actualOutput = {
    output_name: result.output_name, value: result.value,
    unit: result.unit, precision: result.precision
  };
  const outputDigest = sha256Canonical(actualOutput);
  const matches = canonicalJson(expectedOutput) === canonicalJson(actualOutput);
  const timedOut = elapsedSeconds > maxSeconds;
  const status = timedOut ? "TIMEOUT" : (matches ? "REPLAYED_MATCH" : "REPLAY_MISMATCH");
  const limitations = [
    "Replay confirms only this bounded worksheet execution and its recorded inputs.",
    "A matching replay is not a formal proof of a broader proposition.",
    "The worksheet runtime enforces expression depth and node limits; max_steps is checked before evaluation.",
    "Wall-clock limit is checked after this bounded synchronous evaluation and is not a preemptive interrupt."
  ];
  if (!matches) limitations.push("Expected and actual outputs differ; the expected output was not modified.");
  if (timedOut) limitations.push("Observed execution exceeded max_seconds; the synchronous calculation could not be preempted.");

  return Object.freeze({
    schema_version: "1.0.0",
    run_id: runId,
    status,
    workload: {
      workload_id: worksheet.worksheet_id, version: worksheet.version,
      kind: "worksheet", source_sha256: worksheetDigest
    },
    engine: {
      name: "Agence Offline Worksheet Runtime", version: "1.0.0",
      runtime: "Node.js " + process.version, deterministic: true
    },
    inputs,
    expected_output: expectedOutput,
    actual_output: actualOutput,
    resource_bounds: { max_seconds: maxSeconds, max_steps: maxSteps },
    evidence: [
      {
        evidence_id: runId + ".inputs", kind: "input_digest",
        description: "SHA-256 of canonical replay inputs.", sha256: inputDigest
      },
      {
        evidence_id: runId + ".output", kind: "output_digest",
        description: "SHA-256 of canonical actual output.", sha256: outputDigest
      }
    ],
    provenance: {
      created_at: new Date().toISOString(), recorded_by: recordedBy,
      ...(sourceRevision ? { source_revision: sourceRevision } : {})
    },
    limitations
  });
}
