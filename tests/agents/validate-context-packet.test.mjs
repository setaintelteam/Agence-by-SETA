import test from "node:test";
import assert from "node:assert/strict";
import { validateContextPacket } from "../../src/agents/validate-context-packet.mjs";

const now = Date.parse("2026-12-10T12:00:00Z");
const packet = (overrides = {}) => ({
  schema_version: "1.0.0", packet_id: "PACKET-1", task_id: "TASK-1", root_trace_id: "TRACE-1",
  owner_agent_instance_id: "AGENT-1", created_at: "2026-12-10T11:00:00Z", expires_at: "2026-12-10T13:00:00Z",
  classification: "internal", items: [{
    item_id: "ITEM-1", source_ref: "repo://docs/spec.md", source_kind: "repository",
    content_digest: "sha256:" + "a".repeat(64), sensitivity: "internal", trust: "reviewed",
    retrieved_at: "2026-12-10T11:30:00Z", redacted: false
  }], ...overrides
});
test("accepts a provenance-tagged context packet without embedded content", () => {
  const result = validateContextPacket(packet(), { now });
  assert.equal(result.valid, true, JSON.stringify(result.errors));
  assert.deepEqual(result.accepted_item_ids, ["ITEM-1"]);
});
test("rejects expired and future-dated packets", () => {
  assert.ok(validateContextPacket(packet({ expires_at: "2026-12-10T11:59:00Z" }), { now }).errors.includes("packet_expired"));
  assert.ok(validateContextPacket(packet({ created_at: "2026-12-10T12:01:00Z" }), { now }).errors.includes("packet_created_in_future"));
});
test("rejects duplicate item identifiers and malformed digests", () => {
  const p = packet(); p.items.push({ ...p.items[0], content_digest: "bad" });
  const result = validateContextPacket(p, { now });
  assert.ok(result.errors.includes("item_1_duplicate_or_missing_id"));
  assert.ok(result.errors.includes("item_1_invalid_digest"));
});
test("rejects item sensitivity above packet classification", () => {
  const p = packet(); p.items[0].sensitivity = "restricted";
  assert.ok(validateContextPacket(p, { now }).errors.includes("item_0_classification_exceeds_packet"));
});
test("requires redaction for confidential and restricted items", () => {
  const p = packet({ classification: "confidential" }); p.items[0].sensitivity = "confidential";
  assert.ok(validateContextPacket(p, { now }).errors.includes("item_0_sensitive_item_must_be_redacted"));
});
test("rejects inline content and secrets", () => {
  const p = packet(); p.items[0].raw_text = "do not copy";
  assert.ok(validateContextPacket(p, { now }).errors.includes("item_0_inline_content_forbidden"));
});
test("does not accept a caller-asserted verified source by default", () => {
  const p = packet(); p.items[0].trust = "verified_source";
  assert.ok(validateContextPacket(p, { now }).errors.includes("item_0_verified_source_not_permitted"));
});
test("rejects oversized packets and duplicate identifiers", () => {
  const p = packet(); p.items.push({ ...p.items[0], item_id: "ITEM-2" });
  assert.ok(validateContextPacket(p, { now, maxItems: 1 }).errors.includes("invalid_packet_items"));
});
test("never establishes execution authorization", () => {
  assert.equal(validateContextPacket(packet(), { now }).authorization_established, false);
});
