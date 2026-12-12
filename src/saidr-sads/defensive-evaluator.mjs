import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(
  readFileSync(new URL("../../schemas/sads/defensive-alert/1.0.0.schema.json", import.meta.url), "utf8")
);
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validateAlert = ajv.compile(schema);

function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

export class DefensiveEvaluationError extends Error {
  constructor(code, message, details = []) {
    super(message);
    this.name = "DefensiveEvaluationError";
    this.code = code;
    this.details = details;
  }
}

/**
 * Deterministic, synthetic-only telemetry-quality evaluator.
 * It reports whether a feed needs human review; it never declares the
 * environment safe, diagnoses a hazard, directs an animal, or actuates a device.
 */
export function evaluateSyntheticTelemetry(input, { maxAgeSeconds } = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new DefensiveEvaluationError("invalid_input", "Telemetry input must be an object.");
  }
  if (input.synthetic_data !== true) {
    throw new DefensiveEvaluationError("synthetic_data_required", "This evaluator accepts synthetic test data only.");
  }
  if (!Number.isInteger(maxAgeSeconds) || maxAgeSeconds < 1) {
    throw new DefensiveEvaluationError("invalid_policy", "maxAgeSeconds must be an explicitly configured positive integer.");
  }
  if (typeof input.alert_id !== "string" || !input.alert_id.trim()) {
    throw new DefensiveEvaluationError("invalid_alert_id", "A non-empty synthetic alert identifier is required.");
  }
  if (typeof input.created_at !== "string" || Number.isNaN(Date.parse(input.created_at))) {
    throw new DefensiveEvaluationError("invalid_timestamp", "created_at must be a valid timestamp.");
  }
  if (typeof input.source_ref !== "string" || !input.source_ref.trim()) {
    throw new DefensiveEvaluationError("invalid_source", "A source reference is required.");
  }
  if (!["healthy", "degraded", "unknown", "unavailable"].includes(input.health_status)) {
    throw new DefensiveEvaluationError("invalid_health_status", "Unsupported source health status.");
  }
  if (!Number.isInteger(input.data_age_seconds) || input.data_age_seconds < 0) {
    throw new DefensiveEvaluationError("invalid_data_age", "data_age_seconds must be a non-negative integer.");
  }

  const stale = input.data_age_seconds > maxAgeSeconds;
  const unhealthy = input.health_status !== "healthy";
  if (!stale && !unhealthy) {
    return Object.freeze({
      status: "telemetry_current",
      safety_assurance: false,
      alert: null,
      note: "The feed is current and reports healthy status; this is not a guarantee that the environment is safe."
    });
  }

  const alert = {
    schema_version: "1.0.0",
    alert_id: input.alert_id,
    created_at: input.created_at,
    source: {
      source_type: "sensor",
      source_ref: input.source_ref,
      health_status: input.health_status
    },
    alert_type: stale ? "data_quality" : "equipment_status",
    severity: "warning",
    confidence: 1,
    data_age_seconds: input.data_age_seconds,
    limitations: [
      "Synthetic telemetry-quality evaluation only.",
      "This alert does not establish that a hazard is present or absent.",
      "Confidence describes the telemetry-quality classification only, not hazard likelihood.",
      "No environmental threshold or animal behavior inference is evaluated."
    ],
    recommended_handler_review: stale
      ? "Treat this feed as stale. Pause reliance on it and verify conditions using direct observation or another known-good source."
      : "The source is not reporting healthy status. Pause reliance on this feed and inspect or replace it using the handler's normal safety procedure.",
    acknowledgement_state: "pending",
    human_confirmation_required: true,
    synthetic_data: true
  };

  if (!validateAlert(alert)) {
    throw new DefensiveEvaluationError("alert_schema_invalid", "Generated alert failed its schema.", structuredClone(validateAlert.errors ?? []));
  }

  return deepFreeze({
    status: "attention_required",
    safety_assurance: false,
    alert: deepFreeze(alert),
    note: "Human review is required; this evaluator does not take action."
  });
}
