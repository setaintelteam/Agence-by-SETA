import test from "node:test";
import assert from "node:assert/strict";
import { evaluateSourceAuthorization, validateObservation, calculateTaskCompensation, createSyntheticObservation } from "../src/tik-red/offline-runtime.mjs";

const source = {
  source_id: "fixture.demo-001", source_kind: "synthetic_fixture", authorization_status: "approved",
  permitted_purposes: ["nonidentifying_scene_observation"], retention_hours: 0,
  audio_enabled: false, participant_consent_required: true
};

test("synthetic fixture passes the default source gate with audio disabled", () => {
  assert.equal(evaluateSourceAuthorization(source).allowed, true);
});
test("pending or revoked source is denied", () => {
  assert.throws(() => evaluateSourceAuthorization({ ...source, authorization_status: "pending" }), { code: "SOURCE_NOT_APPROVED" });
});
test("audio cannot be enabled", () => {
  assert.throws(() => evaluateSourceAuthorization({ ...source, audio_enabled: true }));
});
test("allow-listed synthetic observation requires review", () => {
  const item = createSyntheticObservation({ observationId: "obs.demo-001", sourceId: source.source_id, label: "scene_indoor" });
  assert.equal(validateObservation(item, source).requires_human_review, true);
});
test("unsupported or sensitive label is rejected", () => {
  const item = createSyntheticObservation({ observationId: "obs.demo-002", sourceId: source.source_id, label: "scene_outdoor" });
  assert.throws(() => validateObservation({ ...item, label: "sexual_activity" }, source));
});
test("task compensation preserves disclosed participant net", () => {
  const task = calculateTaskCompensation({ taskId: "task.demo-001", category: "caption_correction", description: "Correct synthetic captions", grossMinor: 1250, platformFeeMinor: 100, setaVeraAllocationMinor: 50, allocationDisclosed: true, estimatedMinutes: 20 });
  assert.equal(task.participant_net_minor, 1100);
  assert.equal(task.human_review_required, true);
});
test("SETA VERA allocation cannot be hidden", () => {
  assert.throws(() => calculateTaskCompensation({ taskId: "task.demo-002", category: "caption_correction", description: "Review captions", grossMinor: 1000, setaVeraAllocationMinor: 100, allocationDisclosed: false, estimatedMinutes: 15 }));
});
test("sexual/intimate work category cannot be created", () => {
  assert.throws(() => calculateTaskCompensation({ taskId: "task.demo-003", category: "sexual_activity", description: "Not an allowed task", grossMinor: 1000, estimatedMinutes: 10 }));
});
test("fees cannot exceed gross compensation", () => {
  assert.throws(() => calculateTaskCompensation({ taskId: "task.demo-004", category: "accessibility_review", description: "Review synthetic transcript", grossMinor: 100, platformFeeMinor: 101, estimatedMinutes: 10 }));
});
