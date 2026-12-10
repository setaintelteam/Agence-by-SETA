import test from "node:test";
import assert from "node:assert/strict";
import { simulateDesktopSession } from "../../src/adapters/sreek-os/desktop-session.mjs";
import { normalizeConversationRequest } from "../../src/adapters/sreek-chat/conversation.mjs";
import { handleDesktopSessionWebhook } from "../../src/adapters/sreek-os/desktop-session-webhook.mjs";

const sessionPayload = {
  session_id: "S-001",
  user_id: "U-001",
  instance_id: "I-001",
  desktop_profile: "sreek-desktop",
  requested_action: "start",
  authentication_status: "verified",
  session_state: "new",
  instance_state: "running",
  idempotency_key: "IDEMP-001",
  requested_vcpu: 2,
  capacity_vcpu: 4,
  requested_vgpu: 1,
  capacity_vgpu: 1,
  requested_ram_gb: 4,
  capacity_ram_gb: 8,
  requested_storage_gb: 20,
  capacity_storage_gb: 40
};

test("desktop session simulator mirrors Make admission result without physical execution", () => {
  const result = simulateDesktopSession(sessionPayload);
  assert.equal(result.session_decision, "session_start_accepted_simulation");
  assert.equal(result.resource_decision, "ALLOCATED_SIMULATION");
  assert.equal(result.allocated_vcpu, 2);
  assert.equal(result.remaining_vcpu, 2);
  assert.equal(result.physical_execution, false);
  assert.equal(result.persistence_status, "NOT_PERSISTED_STORAGE_QUOTA_BLOCKED");
  assert.equal(result.reservation_status, "ADMISSION_ONLY_NOT_RESERVED");
});

test("desktop session simulator rejects unverified identity", () => {
  const result = simulateDesktopSession({ ...sessionPayload, authentication_status: "unverified" });
  assert.equal(result.session_decision, "blocked_authentication");
});

test("desktop session simulator rejects insufficient virtual capacity", () => {
  const result = simulateDesktopSession({ ...sessionPayload, capacity_vcpu: 1 });
  assert.equal(result.resource_decision, "CAPACITY_DENIED_OR_INVALID");
  assert.equal(result.session_decision, "blocked_resource_capacity");
  assert.equal(result.allocated_vcpu, 0);
});

test("desktop session simulator mirrors Make's close predicate for active and suspended sessions", () => {
  const active = simulateDesktopSession({ ...sessionPayload, requested_action: "close", session_state: "active" });
  const suspended = simulateDesktopSession({ ...sessionPayload, requested_action: "close", session_state: "suspended" });
  const fresh = simulateDesktopSession({ ...sessionPayload, requested_action: "close", session_state: "new" });
  assert.equal(active.session_decision, "session_close_accepted_simulation");
  assert.equal(suspended.session_decision, "session_close_accepted_simulation");
  assert.equal(fresh.session_decision, "blocked_invalid_session_transition");
});

test("desktop session simulator requires an idempotency key but does not claim durable deduplication", () => {
  const result = simulateDesktopSession({ ...sessionPayload, idempotency_key: "" });
  assert.equal(result.session_decision, "blocked_missing_idempotency_key");
  const accepted = simulateDesktopSession(sessionPayload);
  assert.equal(accepted.idempotency, "input_key_echo_only_no_durable_deduplication");
});

test("desktop session webhook contract maps Make response fields and does not claim to listen", () => {
  const result = handleDesktopSessionWebhook(sessionPayload);
  assert.equal(result.status, 200);
  assert.equal(result.headers["content-type"], "application/json");
  assert.equal(result.body.session_decision, "session_start_accepted_simulation");
  assert.equal(result.body.allocated_vcpu, "2");
  assert.equal(result.simulated, true);
  assert.equal(result.network_listener, false);
});

test("conversation adapter normalizes a supported request without pretending to run a model", () => {
  const result = normalizeConversationRequest({
    request_id: "R-001",
    conversation_id: "C-001",
    message: "Hello",
    division: "seta",
    requested_operation: "respond"
  });
  assert.equal(result.accepted, true);
  assert.equal(result.model_execution, "not_performed");
  assert.equal(result.request.message, "Hello");
});

test("conversation adapter rejects unknown divisions and operations", () => {
  const result = normalizeConversationRequest({
    request_id: "R-002",
    conversation_id: "C-002",
    message: "Hello",
    division: "unknown",
    requested_operation: "execute_everything"
  });
  assert.equal(result.accepted, false);
  assert.ok(result.errors.includes("invalid_division"));
  assert.ok(result.errors.includes("invalid_requested_operation"));
});
