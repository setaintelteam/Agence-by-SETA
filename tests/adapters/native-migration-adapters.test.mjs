import test from "node:test";
import assert from "node:assert/strict";
import { simulateDesktopSession } from "../../src/adapters/sreek-os/desktop-session.mjs";
import { normalizeConversationRequest } from "../../src/adapters/sreek-chat/conversation.mjs";

const sessionPayload = {
  session_id: "S-001",
  user_id: "U-001",
  instance_id: "I-001",
  desktop_profile: "sreek-desktop",
  requested_action: "start",
  authentication_status: "verified",
  session_state: "new",
  instance_state: "running",
  requested_vcpu: 2,
  capacity_vcpu: 4,
  requested_vgpu: 1,
  capacity_vgpu: 1,
  requested_ram_gb: 4,
  capacity_ram_gb: 8,
  requested_storage_gb: 20,
  capacity_storage_gb: 40
};

test("desktop session simulator accepts a valid start without claiming physical execution", () => {
  const result = simulateDesktopSession(sessionPayload);
  assert.equal(result.decision, "ACCEPTED_FOR_SIMULATION");
  assert.equal(result.session.next_state, "active");
  assert.equal(result.physical_execution, false);
  assert.equal(result.persistence, "not_implemented");
});

test("desktop session simulator rejects unverified identity", () => {
  const result = simulateDesktopSession({ ...sessionPayload, authentication_status: "unverified" });
  assert.equal(result.decision, "REJECTED");
  assert.ok(result.errors.includes("authentication_not_verified"));
});

test("desktop session simulator rejects insufficient virtual capacity", () => {
  const result = simulateDesktopSession({ ...sessionPayload, capacity_vcpu: 1 });
  assert.equal(result.decision, "REJECTED");
  assert.ok(result.errors.includes("insufficient_vcpu"));
});

test("desktop session simulator rejects invalid state transitions", () => {
  const result = simulateDesktopSession({ ...sessionPayload, session_state: "active" });
  assert.equal(result.decision, "REJECTED");
  assert.equal(result.reason, "invalid_session_transition");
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
