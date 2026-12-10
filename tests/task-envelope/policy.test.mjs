import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { evaluateTaskPolicy } from "../../src/task-envelope/policy.mjs";

const fixture = JSON.parse(
  readFileSync(new URL("../../examples/task-envelope/test-only-example.json", import.meta.url), "utf8")
);
const context = {
  authenticatedActor: { principal_id: fixture.actor.principal_id },
  grantedCapabilities: ["seta.docs.validate", "docs.validate"]
};
const liveEnvelope = {
  ...fixture,
  mode: "live",
  authorization: { decision: "APPROVED", scope: ["records.read"] },
  task_type: "seta.records.read"
};
const validApproval = {
  decision: "APPROVED",
  task_id: liveEnvelope.task_id,
  task_type: liveEnvelope.task_type,
  scope: ["records.read"],
  approver_id: "APPROVER-001",
  approved_at: "2026-12-09T10:00:00Z",
  expires_at: "2026-12-09T12:00:00Z"
};

test("denies malformed policy context", () => {
  const result = evaluateTaskPolicy(fixture, null);
  assert.equal(result.code, "POLICY_CONTEXT_INVALID");
});

test("denies when authenticated actor does not match envelope actor", () => {
  const result = evaluateTaskPolicy(fixture, {
    ...context,
    authenticatedActor: { principal_id: "OTHER-ACTOR" }
  });
  assert.equal(result.code, "ACTOR_NOT_AUTHENTICATED_OR_MISMATCHED");
});

test("denies when task capability is missing", () => {
  const result = evaluateTaskPolicy(fixture, {
    ...context,
    grantedCapabilities: []
  });
  assert.equal(result.code, "CAPABILITY_NOT_GRANTED");
});

test("denies malformed requested capability lists", () => {
  const result = evaluateTaskPolicy({ ...fixture, requested_capabilities: "docs.admin" }, context);
  assert.equal(result.code, "INVALID_ENVELOPE");
});

test("denies when an explicitly requested capability is not granted", () => {
  const result = evaluateTaskPolicy({ ...fixture, requested_capabilities: ["docs.admin"] }, context);
  assert.equal(result.code, "CAPABILITY_NOT_GRANTED");
});

test("denies explicit DENY decisions", () => {
  const result = evaluateTaskPolicy({
    ...fixture,
    authorization: { ...fixture.authorization, decision: "DENY" }
  }, context);
  assert.equal(result.code, "EXPLICITLY_DENIED");
});

test("allows TEST_ONLY in simulation and test modes", () => {
  for (const mode of ["simulation", "test"]) {
    const result = evaluateTaskPolicy({ ...fixture, mode }, context);
    assert.equal(result.allowed, true);
    assert.equal(result.mode, mode);
  }
});

test("denies TEST_ONLY in live mode", () => {
  const result = evaluateTaskPolicy({ ...fixture, mode: "live" }, context);
  assert.equal(result.code, "TEST_ONLY_CANNOT_RUN_LIVE");
});

test("requires a trusted approval record for live execution", () => {
  const result = evaluateTaskPolicy(liveEnvelope, {
    ...context,
    grantedCapabilities: ["seta.records.read"]
  }, new Date("2026-12-09T11:00:00Z"));
  assert.equal(result.code, "TRUSTED_LIVE_APPROVAL_REQUIRED");
});

test("denies live approval task or type mismatch", () => {
  const result = evaluateTaskPolicy(liveEnvelope, {
    ...context,
    grantedCapabilities: ["seta.records.read"],
    approvalRecord: { ...validApproval, task_type: "seta.other" }
  }, new Date("2026-12-09T11:00:00Z"));
  assert.equal(result.code, "APPROVAL_TASK_MISMATCH");
});

test("denies live approval scope mismatch", () => {
  const result = evaluateTaskPolicy(liveEnvelope, {
    ...context,
    grantedCapabilities: ["seta.records.read"],
    approvalRecord: { ...validApproval, scope: ["records.write"] }
  }, new Date("2026-12-09T11:00:00Z"));
  assert.equal(result.code, "APPROVAL_SCOPE_MISMATCH");
});

test("denies approval that is not yet valid", () => {
  const result = evaluateTaskPolicy(liveEnvelope, {
    ...context,
    grantedCapabilities: ["seta.records.read"],
    approvalRecord: validApproval
  }, new Date("2026-12-09T09:00:00Z"));
  assert.equal(result.code, "APPROVAL_NOT_YET_VALID");
});

test("denies impossible calendar dates in trusted approval records", () => {
  const result = evaluateTaskPolicy(liveEnvelope, {
    ...context,
    grantedCapabilities: ["seta.records.read"],
    approvalRecord: { ...validApproval, approved_at: "2026-02-30T10:00:00Z" }
  }, new Date("2026-12-09T11:00:00Z"));
  assert.equal(result.code, "APPROVAL_TIME_INVALID");
});

test("denies expired approval", () => {
  const result = evaluateTaskPolicy(liveEnvelope, {
    ...context,
    grantedCapabilities: ["seta.records.read"],
    approvalRecord: validApproval
  }, new Date("2026-12-09T12:00:00Z"));
  assert.equal(result.code, "APPROVAL_EXPIRED");
});

test("allows a current matching trusted live approval", () => {
  const result = evaluateTaskPolicy(liveEnvelope, {
    ...context,
    grantedCapabilities: ["seta.records.read"],
    approvalRecord: validApproval
  }, new Date("2026-12-09T11:00:00Z"));
  assert.deepEqual(result, { allowed: true, code: "LIVE_APPROVAL_VERIFIED", mode: "live" });
});

test("denies empty or missing actor identifiers even when both sides match", () => {
  for (const principal_id of ["", "   ", undefined]) {
    const envelope = { ...fixture, actor: { ...fixture.actor, principal_id } };
    const authenticatedActor = { principal_id };
    const result = evaluateTaskPolicy(envelope, { ...context, authenticatedActor });
    assert.equal(result.code, "INVALID_ENVELOPE");
  }
});

test("denies empty task identifiers and task types", () => {
  for (const [field, value] of [["task_id", ""], ["task_id", "   "], ["task_type", ""], ["task_type", "   "]]) {
    const result = evaluateTaskPolicy({ ...fixture, [field]: value }, context);
    assert.equal(result.code, "INVALID_ENVELOPE");
  }
});

test("denies an empty trusted authenticated principal", () => {
  const result = evaluateTaskPolicy(fixture, {
    ...context,
    authenticatedActor: { principal_id: "   " }
  });
  assert.equal(result.code, "ACTOR_NOT_AUTHENTICATED_OR_MISMATCHED");
});

test("denies blank approver identifiers in live approval records", () => {
  const result = evaluateTaskPolicy(liveEnvelope, {
    ...context,
    grantedCapabilities: ["seta.records.read"],
    approvalRecord: { ...validApproval, approver_id: "   " }
  }, new Date("2026-12-09T11:00:00Z"));
  assert.equal(result.code, "APPROVER_ID_REQUIRED");
});
