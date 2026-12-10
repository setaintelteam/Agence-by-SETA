import test from "node:test";
import assert from "node:assert/strict";
import { evaluateAuthorization } from "../../src/policy/authorize.mjs";

const now = Date.parse("2026-12-10T12:00:00.000Z");
const principal = { verified: true, subject: "member-001" };
const request = {
  task_id: "task-001", action: "docs.validate", resource: "document:123",
  capability: "docs.validate", mode: "test"
};
const approval = {
  verified: true, approval_id: "approval-001", principal_id: "member-001",
  task_id: "task-001", action: "docs.validate", resource: "document:123",
  scope: ["docs.validate"], expires_at: "2026-12-10T13:00:00.000Z", revoked: false
};

test("allows a verified exact-scope test request", () => {
  const result = evaluateAuthorization({ principal, approval, request, now });
  assert.equal(result.allowed, true);
  assert.equal(result.liveExecutionEnabled, false);
});

test("fails closed for unverified principal or approval", () => {
  assert.ok(evaluateAuthorization({ principal: { ...principal, verified: false }, approval, request, now })
    .reasons.includes("principal_not_verified"));
  assert.ok(evaluateAuthorization({ principal, approval: { ...approval, verified: false }, request, now })
    .reasons.includes("approval_not_verified"));
});

test("binds approval to exact principal, task, action, and resource", () => {
  for (const [key, value, expected] of [
    ["principal_id", "other", "approval_principal_mismatch"],
    ["task_id", "other", "approval_task_mismatch"],
    ["action", "docs.publish", "approval_action_mismatch"],
    ["resource", "document:999", "approval_resource_mismatch"]
  ]) {
    const result = evaluateAuthorization({ principal, approval: { ...approval, [key]: value }, request, now });
    assert.ok(result.reasons.includes(expected), expected);
  }
});

test("rejects expired, revoked, and out-of-scope approvals", () => {
  assert.ok(evaluateAuthorization({ principal, approval: { ...approval, expires_at: "2026-12-10T11:00:00Z" }, request, now })
    .reasons.includes("approval_expired_or_invalid"));
  assert.ok(evaluateAuthorization({ principal, approval: { ...approval, revoked: true }, request, now })
    .reasons.includes("approval_revoked"));
  assert.ok(evaluateAuthorization({ principal, approval: { ...approval, scope: [] }, request, now })
    .reasons.includes("capability_out_of_scope"));
});

test("rejects live mode regardless of approval", () => {
  const result = evaluateAuthorization({ principal, approval, request: { ...request, mode: "live" }, now });
  assert.equal(result.allowed, false);
  assert.ok(result.reasons.includes("execution_mode_not_allowed"));
  assert.equal(result.liveExecutionEnabled, false);
});
