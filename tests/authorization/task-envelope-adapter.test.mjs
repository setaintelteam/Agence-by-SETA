import test from "node:test";
import assert from "node:assert/strict";
import { evaluateTaskEnvelopeAuthorization } from "../../src/authorization/task-envelope-adapter.mjs";

const envelope = {
  envelope_version: "1.0.0",
  task_id: "TASK-001",
  task_type: "repo.file.read",
  created_at: "2026-12-09T20:00:00Z",
  actor: { principal_id: "member-1", principal_type: "human" },
  mode: "test",
  authorization: { decision: "TEST_ONLY", scope: ["repository:repo-1"] },
  idempotency_key: "TASK-001",
  payload: { path: "README.md" }
};

const input = {
  envelope,
  trustedPrincipal: {
    principal_id: "member-1",
    status: "active",
    evidence_status: "verified",
    issuer: "identity.example.test"
  },
  operationEntry: {
    operation_id: "repo.file.read",
    status: "enabled",
    required_capabilities: ["repo.file.read"],
    allowed_modes: ["test"],
    resource_scope: ["repository"]
  },
  resource: { resource_type: "repository", resource_id: "repo-1" },
  grants: [{
    grant_id: "grant-1",
    principal_id: "member-1",
    capability_id: "repo.file.read",
    resource_type: "repository",
    resource_id: "repo-1",
    mode: "test",
    effect: "allow",
    status: "active",
    valid_from: "2026-12-01T00:00:00Z",
    expires_at: "2027-01-01T00:00:00Z",
    issuer: "identity.example.test"
  }],
  trustedIssuers: ["identity.example.test"],
  now: "2026-12-09T20:00:00Z"
};

test("evaluates an envelope using trusted principal and registry inputs", () => {
  const result = evaluateTaskEnvelopeAuthorization(input);
  assert.equal(result.decision, "ALLOW");
  assert.equal(result.task_id, "TASK-001");
  assert.equal(result.mode, "test");
});

test("rejects a mismatch between envelope actor and trusted principal", () => {
  const result = evaluateTaskEnvelopeAuthorization({
    ...input,
    trustedPrincipal: { ...input.trustedPrincipal, principal_id: "other-member" }
  });
  assert.equal(result.reason, "principal_binding_mismatch");
});

test("does not let the envelope request an unregistered capability", () => {
  const result = evaluateTaskEnvelopeAuthorization({
    ...input,
    envelope: { ...envelope, requested_capabilities: ["repo.admin.root"] }
  });
  assert.equal(result.reason, "requested_capability_not_registered");
});

test("rejects a resource type outside the registry entry scope", () => {
  const result = evaluateTaskEnvelopeAuthorization({
    ...input,
    resource: { resource_type: "other-resource", resource_id: "repo-1" }
  });
  assert.equal(result.reason, "resource_scope_not_registered");
});

test("an explicit envelope deny remains a deny", () => {
  const result = evaluateTaskEnvelopeAuthorization({
    ...input,
    envelope: {
      ...envelope,
      authorization: { ...envelope.authorization, decision: "DENY" }
    }
  });
  assert.equal(result.reason, "envelope_explicitly_denied");
});

test("an envelope approval does not bypass live-mode denial", () => {
  const result = evaluateTaskEnvelopeAuthorization({
    ...input,
    envelope: {
      ...envelope,
      mode: "live",
      authorization: {
        decision: "APPROVED",
        scope: ["repository:repo-1"],
        approver: "approver-1",
        approved_at: "2026-12-09T19:00:00Z",
        expires_at: "2026-12-10T19:00:00Z"
      }
    },
    operationEntry: { ...input.operationEntry, allowed_modes: ["live"] },
    grants: [{ ...input.grants[0], mode: "live" }]
  });
  assert.equal(result.reason, "live_mode_blocked");
});

test("rejects malformed task envelopes before policy evaluation", () => {
  const result = evaluateTaskEnvelopeAuthorization({
    ...input,
    envelope: { ...envelope, task_id: "" }
  });
  assert.equal(result.reason, "invalid_task_envelope");
});
