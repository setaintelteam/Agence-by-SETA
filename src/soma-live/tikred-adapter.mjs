/**
 * SOMA-LIVE Tik.red adapter boundary.
 *
 * This module deliberately does not connect to Tik.red, fetch pages, join rooms,
 * receive media, or collect user-level activity. It normalizes synthetic fixtures
 * until a separately reviewed, explicitly authorized provider is configured.
 */

const ALLOWED_MODES = new Set(["synthetic", "authorized_provider"]);
const ALLOWED_EVENT_TYPES = new Set([
  "broadcast_started",
  "broadcast_ended",
  "aggregate_viewer_count",
  "aggregate_reaction_count",
  "moderation_alert_count",
  "platform_policy_observation"
]);
const FORBIDDEN_KEYS = new Set([
  "video", "audio", "media", "media_url", "stream_url", "recording_url",
  "username", "user_id", "account_id", "chat", "message", "message_text",
  "private_message", "biometric", "face_embedding", "voiceprint"
]);

function assertNoForbiddenFields(value, path = "event") {
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    if (FORBIDDEN_KEYS.has(key.toLowerCase())) {
      throw new TypeError(`Forbidden field: ${path}.${key}`);
    }
    assertNoForbiddenFields(child, `${path}.${key}`);
  }
}

export function normalizeTikredEvent(input, options = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("Event must be an object");
  }

  assertNoForbiddenFields(input);

  const sourceMode = input.source_mode;
  if (!ALLOWED_MODES.has(sourceMode)) {
    throw new TypeError("source_mode must be synthetic or authorized_provider");
  }
  if (sourceMode === "authorized_provider" && options.providerAuthorized !== true) {
    throw new Error("Live provider ingestion is disabled: written authorization and review are required");
  }

  if (!ALLOWED_EVENT_TYPES.has(input.event_type)) {
    throw new TypeError("event_type is not allowlisted");
  }
  if (typeof input.event_id !== "string" || input.event_id.length < 1 || input.event_id.length > 128) {
    throw new TypeError("event_id must be a non-empty string up to 128 characters");
  }
  if (typeof input.provenance_id !== "string" || input.provenance_id.length < 1) {
    throw new TypeError("provenance_id is required");
  }

  const occurredAt = new Date(input.occurred_at);
  if (!input.occurred_at || Number.isNaN(occurredAt.getTime())) {
    throw new TypeError("occurred_at must be a valid timestamp");
  }

  let aggregate;
  if (input.aggregate !== undefined) {
    if (!Number.isFinite(input.aggregate) || input.aggregate < 0) {
      throw new TypeError("aggregate must be a non-negative finite number");
    }
    aggregate = input.aggregate;
  }

  const reviewStatus = input.review_status ?? "pending";
  if (!["pending", "approved", "rejected"].includes(reviewStatus)) {
    throw new TypeError("review_status is invalid");
  }

  return Object.freeze({
    event_id: input.event_id,
    platform: "tik.red",
    source_mode: sourceMode,
    event_type: input.event_type,
    occurred_at: occurredAt.toISOString(),
    ...(aggregate === undefined ? {} : { aggregate }),
    provenance_id: input.provenance_id,
    review_status: reviewStatus
  });
}

export function connectorStatus({ writtenAuthorization = false, legalReview = false, safetyReview = false } = {}) {
  const enabled = writtenAuthorization && legalReview && safetyReview;
  return Object.freeze({
    platform: "tik.red",
    mode: enabled ? "authorized_provider_pending_implementation" : "research_only",
    live_ingestion_enabled: false,
    written_authorization: Boolean(writtenAuthorization),
    legal_review: Boolean(legalReview),
    safety_review: Boolean(safetyReview),
    note: enabled
      ? "Provider implementation and security tests are still required."
      : "No live feed connection. Use public documents and synthetic fixtures only."
  });
}
