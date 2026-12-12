const ALLOWED_LABELS = new Set([
  "scene_indoor", "scene_outdoor", "object_vehicle", "object_animal",
  "object_person_aggregate", "environmental_weather_visible",
  "caption_text_present", "equipment_state_visible", "accessibility_annotation_needed"
]);
const ALLOWED_TASKS = new Set([
  "caption_correction", "accessibility_review", "nonidentifying_event_tagging",
  "equipment_status_annotation", "environmental_research_annotation"
]);
const ID = /^[a-z0-9][a-z0-9._-]{2,99}$/;

function reject(message, code = "TIKRED_POLICY_REJECTED") {
  const error = new Error(message);
  error.code = code;
  throw error;
}

export function evaluateSourceAuthorization(source) {
  if (!source || typeof source !== "object" || Array.isArray(source)) reject("Source authorization must be an object");
  if (!ID.test(source.source_id ?? "")) reject("Invalid source_id");
  if (!["synthetic_fixture", "rights_holder_authorized_public_stream", "consented_private_stream"].includes(source.source_kind)) reject("Unsupported source kind");
  if (source.authorization_status !== "approved") reject("Source is not approved", "SOURCE_NOT_APPROVED");
  if (source.audio_enabled !== false) reject("Audio ingestion is disabled by policy");
  if (source.participant_consent_required !== true) reject("Participant consent requirement cannot be disabled");
  if (!Array.isArray(source.permitted_purposes) || source.permitted_purposes.length === 0) reject("At least one permitted purpose is required");
  if (!Number.isInteger(source.retention_hours) || source.retention_hours < 0 || source.retention_hours > 720) reject("Retention window is outside policy");
  return { allowed: true, source_id: source.source_id, mode: source.source_kind === "synthetic_fixture" ? "synthetic_only" : "authorized_source_pending_live_adapter", audio_enabled: false };
}

export function validateObservation(observation, source) {
  evaluateSourceAuthorization(source);
  if (!observation || typeof observation !== "object" || Array.isArray(observation)) reject("Observation must be an object");
  if (!ID.test(observation.observation_id ?? "") || observation.source_id !== source.source_id) reject("Observation identity/source mismatch");
  if (!ALLOWED_LABELS.has(observation.label)) reject("Observation label is not allow-listed");
  if (typeof observation.confidence !== "number" || !Number.isFinite(observation.confidence) || observation.confidence < 0 || observation.confidence > 1) reject("Invalid confidence");
  if (typeof observation.synthetic !== "boolean") reject("Observation must declare synthetic status");
  if (!["unreviewed", "accepted", "rejected"].includes(observation.review_status)) reject("Invalid review status");
  return { accepted_by_policy: true, requires_human_review: observation.review_status === "unreviewed", observation_id: observation.observation_id, label: observation.label };
}

export function calculateTaskCompensation({ taskId, category, description, grossMinor, platformFeeMinor = 0, currency = "USD", estimatedMinutes, setaVeraAllocationMinor = 0, allocationDisclosed = false }) {
  if (!ID.test(taskId ?? "")) reject("Invalid task ID");
  if (!ALLOWED_TASKS.has(category)) reject("Task category is not permitted");
  if (typeof description !== "string" || description.trim().length === 0 || description.length > 1000) reject("Task description is invalid");
  for (const [name, amount] of Object.entries({ grossMinor, platformFeeMinor, setaVeraAllocationMinor })) {
    if (!Number.isSafeInteger(amount) || amount < 0) reject(`${name} must be a non-negative safe integer`);
  }
  if (platformFeeMinor + setaVeraAllocationMinor > grossMinor) reject("Fees and allocations cannot exceed gross compensation");
  if (setaVeraAllocationMinor > 0 && allocationDisclosed !== true) reject("SETA VERA allocation must be disclosed before task acceptance");
  if (!/^[A-Z]{3}$/.test(currency)) reject("Currency must be an ISO-style three-letter code");
  if (!Number.isInteger(estimatedMinutes) || estimatedMinutes < 1 || estimatedMinutes > 10080) reject("Estimated minutes are invalid");
  return {
    schema_version: "1.0.0", task_id: taskId, category, description: description.trim(),
    status: "review_required", gross_compensation_minor: grossMinor, currency,
    platform_fee_minor: platformFeeMinor,
    participant_net_minor: grossMinor - platformFeeMinor - setaVeraAllocationMinor,
    estimated_minutes: estimatedMinutes, compensation_disclosed: true,
    human_review_required: true, seta_vera_allocation_minor: setaVeraAllocationMinor,
    allocation_disclosed: allocationDisclosed
  };
}

export function createSyntheticObservation({ observationId, sourceId, label, confidence = 0.9, observedAt = "2026-01-01T00:00:00.000Z" }) {
  if (!ALLOWED_LABELS.has(label)) reject("Synthetic label is not allow-listed");
  return { schema_version: "1.0.0", observation_id: observationId, source_id: sourceId, observed_at: observedAt, label, confidence, review_status: "unreviewed", model_revision: "synthetic-fixture-v1", synthetic: true };
}
