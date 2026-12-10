import test from "node:test";
import assert from "node:assert/strict";
import { evaluateCapabilityRequest } from "../../src/authorization/evaluate-capabilities.mjs";

const base = {
  principal: {
    principal_id: "MEMBER-001",
    status: "active",
    evidence_status: "verified",
    issuer: "https://identity.example.test"
  },
  operation: {
    operation_id: "docs.validate",
    status: "enabled",
    required_capabilities: ["docs.validate"],
    allowed_modes: ["simulation", "test"]
  },
  resource: { resource_type: "repository", resource_id: "agence-by-seta" },
  mode: "test",
  now: "2026-12-09T12:00:00Z",
  trustedIssuers: ["https://identity.example.test"],
  grants: [{
    principal_id: "MEMBER-001",
    capability_id: "docs.validate",
    resource_type: "repository",
    resource_id: "agence-by-seta",
    mode: "test",
    effect: "allow",
    status: "active",
    issuer: "https://identity.example.test",
    valid_from: "2026-12-09T11:00:00Z",
    expires_at: "2026-12-09T13:00:00Z"
  }]
};

function evaluate(overrides = {}) {
  return evaluateCapabilityRequest({ ...base, ...overrides });
}

test("allows a verified principal with a current exact-scope grant", () => {
  const result = evaluate();
  assert.equal(result.decision, "ALLOW");
  assert.deepEqual(result.matched_capabilities, ["docs.validate"]);
});

test("denies whitespace-only principal identifiers", () => {
  const result = evaluate({
    principal: { ...base.principal, principal_id: "   " }
  });
  assert.equal(result.reason, "principal_not_verified");
});

test("denies whitespace-only operation identifiers", () => {
  const result = evaluate({
    operation: { ...base.operation, operation_id: "   " }
  });
  assert.equal(result.reason, "operation_not_enabled_or_invalid");
});

test("denies empty or whitespace-only required capabilities", () => {
  for (const capability of ["", "   "]) {
    const result = evaluate({
      operation: { ...base.operation, required_capabilities: [capability] }
    });
    assert.equal(result.reason, "invalid_required_capability");
  }
});

test("denies duplicate required capabilities", () => {
  const result = evaluate({
    operation: { ...base.operation, required_capabilities: ["docs.validate", "docs.validate"] }
  });
  assert.equal(result.reason, "invalid_required_capability");
});

test("denies whitespace-only resource identifiers", () => {
  const result = evaluate({
    resource: { resource_type: "repository", resource_id: "   " }
  });
  assert.equal(result.reason, "invalid_resource_scope");
});

test("denies unsupported execution modes even if listed by the operation", () => {
  const result = evaluate({
    mode: "production",
    operation: { ...base.operation, allowed_modes: ["production"] }
  });
  assert.equal(result.reason, "mode_not_allowed");
});

test("denies a grant whose start time is in the future", () => {
  const result = evaluate({
    grants: [{ ...base.grants[0], valid_from: "2026-12-09T12:00:01Z" }]
  });
  assert.equal(result.reason, "missing_or_out_of_scope_grant");
});

test("denies a grant at its exclusive expiry boundary", () => {
  const result = evaluate({
    now: "2026-12-09T13:00:00Z"
  });
  assert.equal(result.reason, "missing_or_out_of_scope_grant");
});

test("denies impossible calendar dates in evaluation time", () => {
  const result = evaluate({ now: "2026-02-30T12:00:00Z" });
  assert.equal(result.reason, "invalid_request");
});

test("denies non-RFC3339 timestamps even when Date.parse might accept them", () => {
  const result = evaluate({ now: "December 9, 2026 12:00 UTC" });
  assert.equal(result.reason, "invalid_request");
});

test("denies impossible calendar dates in grants", () => {
  const result = evaluate({
    grants: [{ ...base.grants[0], valid_from: "2026-02-30T00:00:00Z" }]
  });
  assert.equal(result.reason, "missing_or_out_of_scope_grant");
});

test("explicit deny overrides a matching allow grant", () => {
  const denyGrant = { ...base.grants[0], effect: "deny" };
  const result = evaluate({ grants: [...base.grants, denyGrant] });
  assert.equal(result.reason, "explicit_deny");
  assert.deepEqual(result.denied_capabilities, ["docs.validate"]);
});

test("a grant for another resource does not authorize this resource", () => {
  const result = evaluate({
    grants: [{ ...base.grants[0], resource_id: "another-repository" }]
  });
  assert.equal(result.reason, "missing_or_out_of_scope_grant");
});
