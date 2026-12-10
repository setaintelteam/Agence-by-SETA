import test from "node:test";
import assert from "node:assert/strict";
import { normalizeTikredEvent, connectorStatus } from "../src/soma-live/tikred-adapter.mjs";

const fixture = {
  event_id: "synthetic-evt-001",
  source_mode: "synthetic",
  event_type: "aggregate_viewer_count",
  occurred_at: "2026-12-10T20:00:00.000Z",
  aggregate: 42,
  provenance_id: "fixture-set-001",
  review_status: "approved"
};

test("normalizes a synthetic aggregate event", () => {
  const event = normalizeTikredEvent(fixture);
  assert.equal(event.platform, "tik.red");
  assert.equal(event.aggregate, 42);
  assert.equal(event.source_mode, "synthetic");
});

test("rejects an unapproved source mode", () => {
  assert.throws(() => normalizeTikredEvent({ ...fixture, source_mode: "scraper" }), /source_mode/);
});

test("rejects provider events without explicit authorization", () => {
  assert.throws(
    () => normalizeTikredEvent({ ...fixture, source_mode: "authorized_provider" }),
    /written authorization/
  );
});

test("rejects media and identity-bearing fields", () => {
  assert.throws(
    () => normalizeTikredEvent({ ...fixture, media_url: "https://example.invalid/live.mp4" }),
    /Forbidden field/
  );
  assert.throws(
    () => normalizeTikredEvent({ ...fixture, username: "performer" }),
    /Forbidden field/
  );
});

test("rejects invalid aggregate values", () => {
  assert.throws(() => normalizeTikredEvent({ ...fixture, aggregate: -1 }), /non-negative/);
});

test("live ingestion remains disabled until all review gates are true", () => {
  assert.equal(connectorStatus().live_ingestion_enabled, false);
  assert.equal(
    connectorStatus({ writtenAuthorization: true, legalReview: true, safetyReview: true }).live_ingestion_enabled,
    false
  );
});
