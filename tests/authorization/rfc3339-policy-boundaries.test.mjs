import test from "node:test";
import assert from "node:assert/strict";
import { evaluateCapabilityRequest } from "../../src/authorization/evaluate-capabilities.mjs";

const grant = {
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
};

const base = {
  principal: {
    principal_id: "member-1",
    status: "active",
    evidence_status: "verified",
    issuer: "identity.example.test"
  },
  operation: {
    operation_id: "repo.file.read",
    status: "enabled",
    required_capabilities: ["repo.file.read"],
    allowed_modes: ["test"]
  },
  resource: { resource_type: "repository", resource_id: "repo-1" },
  mode: "test",
  now: "2026-12-09T20:00:00Z",
  grants: [grant],
  trustedIssuers: ["identity.example.test"]
};

function evaluate(overrides = {}) {
  return evaluateCapabilityRequest({ ...base, ...overrides });
}

test("accepts valid RFC3339 UTC timestamps", () => {
  assert.equal(evaluate().decision, "ALLOW");
});

test("accepts valid RFC3339 timestamps with fractional seconds and timezone offsets", () => {
  const result = evaluate({
    now: "2026-12-09T15:00:00.125-05:00",
    grants: [{
      ...grant,
      valid_from: "2026-12-01T00:00:00.000+00:00",
      expires_at: "2027-01-01T00:00:00.000+00:00"
    }]
  });
  assert.equal(result.decision, "ALLOW");
});

test("accepts leap-day timestamps in leap years", () => {
  const result = evaluate({
    now: "2024-02-29T12:00:00Z",
    grants: [{ ...grant, valid_from: "2024-02-28T00:00:00Z", expires_at: "2024-03-01T00:00:00Z" }]
  });
  assert.equal(result.decision, "ALLOW");
});

test("rejects leap-day timestamps in non-leap years", () => {
  assert.equal(evaluate({ now: "2023-02-29T12:00:00Z" }).reason, "invalid_request");
});

test("rejects invalid timezone offsets", () => {
  assert.equal(evaluate({ now: "2026-12-09T12:00:00+24:00" }).reason, "invalid_request");
  assert.equal(evaluate({ now: "2026-12-09T12:00:00+01:60" }).reason, "invalid_request");
});

test("rejects year zero and invalid clock values", () => {
  assert.equal(evaluate({ now: "0000-01-01T00:00:00Z" }).reason, "invalid_request");
  assert.equal(evaluate({ now: "2026-12-09T24:00:00Z" }).reason, "invalid_request");
});

test("rejects whitespace-only issuer and principal identifiers", () => {
  assert.equal(
    evaluate({ principal: { ...base.principal, principal_id: "   " } }).reason,
    "principal_not_verified"
  );
  assert.equal(
    evaluate({ principal: { ...base.principal, issuer: "   " } }).reason,
    "principal_not_verified"
  );
});

test("rejects blank operation and resource identifiers", () => {
  assert.equal(
    evaluate({ operation: { ...base.operation, operation_id: "   " } }).reason,
    "operation_not_enabled_or_invalid"
  );
  assert.equal(
    evaluate({ resource: { resource_type: "repository", resource_id: "   " } }).reason,
    "invalid_resource_scope"
  );
});

test("rejects duplicate and whitespace-only capabilities", () => {
  assert.equal(
    evaluate({ operation: { ...base.operation, required_capabilities: ["repo.file.read", "repo.file.read"] } }).reason,
    "invalid_required_capability"
  );
  assert.equal(
    evaluate({ operation: { ...base.operation, required_capabilities: ["   "] } }).reason,
    "invalid_required_capability"
  );
});

test("does not permit an unknown mode even if operation metadata lists it", () => {
  assert.equal(
    evaluate({ mode: "production", operation: { ...base.operation, allowed_modes: ["production"] } }).reason,
    "mode_not_allowed"
  );
});
