import test from "node:test";
import assert from "node:assert/strict";
import { evaluateSyntheticTelemetry, DefensiveEvaluationError } from "../../src/saidr-sads/defensive-evaluator.mjs";

const base = {
  alert_id: "ALERT-TELEMETRY-SYNTH-001",
  created_at: "2026-12-12T13:00:00Z",
  source_ref: "SENSOR-SYNTH-001",
  health_status: "healthy",
  data_age_seconds: 5,
  synthetic_data: true
};

test("current healthy telemetry is not described as environmental safety", () => {
  const result = evaluateSyntheticTelemetry(base, { maxAgeSeconds: 30 });
  assert.equal(result.status, "telemetry_current");
  assert.equal(result.safety_assurance, false);
  assert.equal(result.alert, null);
  assert.match(result.note, /not a guarantee/i);
});

test("stale telemetry creates a data-quality alert for human review", () => {
  const result = evaluateSyntheticTelemetry({ ...base, data_age_seconds: 31 }, { maxAgeSeconds: 30 });
  assert.equal(result.status, "attention_required");
  assert.equal(result.alert.alert_type, "data_quality");
  assert.equal(result.alert.severity, "warning");
  assert.equal(result.alert.human_confirmation_required, true);
  assert.match(result.alert.recommended_handler_review, /stale/i);
});

test("degraded source creates an equipment-status alert", () => {
  const result = evaluateSyntheticTelemetry({ ...base, health_status: "degraded" }, { maxAgeSeconds: 30 });
  assert.equal(result.alert.alert_type, "equipment_status");
  assert.equal(result.alert.source.health_status, "degraded");
});

test("unavailable source is never treated as safe", () => {
  const result = evaluateSyntheticTelemetry({ ...base, health_status: "unavailable" }, { maxAgeSeconds: 30 });
  assert.equal(result.status, "attention_required");
  assert.equal(result.safety_assurance, false);
});

test("staleness takes precedence when both source and data are unhealthy", () => {
  const result = evaluateSyntheticTelemetry({ ...base, health_status: "unknown", data_age_seconds: 99 }, { maxAgeSeconds: 30 });
  assert.equal(result.alert.alert_type, "data_quality");
});

test("rejects non-synthetic telemetry", () => {
  assert.throws(
    () => evaluateSyntheticTelemetry({ ...base, synthetic_data: false }, { maxAgeSeconds: 30 }),
    error => error instanceof DefensiveEvaluationError && error.code === "synthetic_data_required"
  );
});

test("requires an explicit positive freshness policy", () => {
  assert.throws(
    () => evaluateSyntheticTelemetry(base, {}),
    error => error instanceof DefensiveEvaluationError && error.code === "invalid_policy"
  );
});

test("rejects invalid sensor ages and health values", () => {
  assert.throws(() => evaluateSyntheticTelemetry({ ...base, data_age_seconds: -1 }, { maxAgeSeconds: 30 }), /data_age_seconds/);
  assert.throws(() => evaluateSyntheticTelemetry({ ...base, health_status: "safe" }, { maxAgeSeconds: 30 }), /health status/);
});

test("alert output contains no animal command or autonomous action", () => {
  const result = evaluateSyntheticTelemetry({ ...base, data_age_seconds: 90 }, { maxAgeSeconds: 30 });
  assert.equal("animal_command" in result.alert, false);
  assert.equal("autonomous_action" in result.alert, false);
});
