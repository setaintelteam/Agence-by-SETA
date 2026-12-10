import test from "node:test";
import assert from "node:assert/strict";
import { evaluateCapabilityRequest } from "../../src/authorization/evaluate-capabilities.mjs";

const base = {
  principal: { principal_id: "member-1", status: "active", evidence_status: "verified", issuer: "identity.example.test" },
  operation: { operation_id: "repo.file.read", status: "enabled", required_capabilities: ["repo.file.read"], allowed_modes: ["test"], side_effect_class: "read_only" },
  resource: { resource_type: "repository", resource_id: "repo-1" },
  mode: "test",
  now: "2026-12-09T20:00:00Z",
  trustedIssuers: ["identity.example.test"],
  grants: [{ grant_id: "grant-1", principal_id: "member-1", capability_id: "repo.file.read", resource_type: "repository", resource_id: "repo-1", mode: "test", effect: "allow", status: "active", valid_from: "2026-12-01T00:00:00Z", expires_at: "2027-01-01T00:00:00Z", issuer: "identity.example.test" }]
};

test("allows when every required capability has an active exact-scope grant", () => {
  const result = evaluateCapabilityRequest(base);
  assert.equal(result.decision, "ALLOW");
  assert.deepEqual(result.matched_capabilities, ["repo.file.read"]);
});

test("deny overrides a matching allow", () => {
  const denyGrant = { ...base.grants[0], grant_id: "grant-deny", effect: "deny" };
  const result = evaluateCapabilityRequest({ ...base, grants: [...base.grants, denyGrant] });
  assert.equal(result.decision, "DENY");
  assert.equal(result.reason, "explicit_deny");
});

test("denies when a required capability is missing", () => {
  const operation = { ...base.operation, required_capabilities: ["repo.file.read", "repo.file.write"] };
  const result = evaluateCapabilityRequest({ ...base, operation });
  assert.equal(result.reason, "missing_or_out_of_scope_grant");
});

test("denies a grant scoped to a different resource", () => {
  const result = evaluateCapabilityRequest({ ...base, resource: { resource_type: "repository", resource_id: "repo-2" } });
  assert.equal(result.decision, "DENY");
});

test("denies a grant scoped to a different mode", () => {
  const result = evaluateCapabilityRequest({ ...base, mode: "simulation" });
  assert.equal(result.decision, "DENY");
});

test("denies expired grants", () => {
  const grants = [{ ...base.grants[0], expires_at: "2026-12-09T19:59:59Z" }];
  assert.equal(evaluateCapabilityRequest({ ...base, grants }).decision, "DENY");
});

test("ignores revoked grants", () => {
  const grants = [{ ...base.grants[0], status: "revoked" }];
  assert.equal(evaluateCapabilityRequest({ ...base, grants }).decision, "DENY");
});

test("denies grants from an untrusted issuer", () => {
  const grants = [{ ...base.grants[0], issuer: "unknown.example.test" }];
  assert.equal(evaluateCapabilityRequest({ ...base, grants }).decision, "DENY");
});

test("denies unverified principal evidence", () => {
  const principal = { ...base.principal, evidence_status: "asserted" };
  const result = evaluateCapabilityRequest({ ...base, principal });
  assert.equal(result.reason, "principal_not_verified");
});

test("denies disabled operations", () => {
  const operation = { ...base.operation, status: "disabled" };
  assert.equal(evaluateCapabilityRequest({ ...base, operation }).decision, "DENY");
});

test("denies malformed input", () => {
  assert.equal(evaluateCapabilityRequest(null).reason, "invalid_request");
});

test("requires every capability when multiple capabilities are declared", () => {
  const operation = { ...base.operation, required_capabilities: ["repo.file.read", "repo.metadata.read"] };
  const grants = [...base.grants, { ...base.grants[0], grant_id: "grant-2", capability_id: "repo.metadata.read" }];
  const result = evaluateCapabilityRequest({ ...base, operation, grants });
  assert.equal(result.decision, "ALLOW");
  assert.equal(result.matched_capabilities.length, 2);
});

test("denies a principal from an untrusted issuer", () => {
  const principal = { ...base.principal, issuer: "unknown.example.test" };
  assert.equal(evaluateCapabilityRequest({ ...base, principal }).reason, "principal_not_verified");
});

test("denies grants that are not yet valid", () => {
  const grants = [{ ...base.grants[0], valid_from: "2026-12-10T00:00:00Z" }];
  assert.equal(evaluateCapabilityRequest({ ...base, grants }).decision, "DENY");
});

test("denies grants with an invalid or reversed validity interval", () => {
  const invalid = [{ ...base.grants[0], valid_from: "not-a-time" }];
  const reversed = [{ ...base.grants[0], valid_from: "2027-01-02T00:00:00Z", expires_at: "2027-01-01T00:00:00Z" }];
  assert.equal(evaluateCapabilityRequest({ ...base, grants: invalid }).decision, "DENY");
  assert.equal(evaluateCapabilityRequest({ ...base, grants: reversed }).decision, "DENY");
});

test("denies when operation does not permit the requested mode", () => {
  const operation = { ...base.operation, allowed_modes: ["simulation"] };
  assert.equal(evaluateCapabilityRequest({ ...base, operation }).reason, "mode_not_allowed");
});

test("denies when the resource identity is incomplete", () => {
  const resource = { resource_type: "repository", resource_id: "" };
  assert.equal(evaluateCapabilityRequest({ ...base, resource }).reason, "invalid_resource_scope");
});

test("denies when trusted issuer configuration is missing", () => {
  assert.equal(evaluateCapabilityRequest({ ...base, trustedIssuers: [] }).reason, "invalid_request");
});

test("rejects impossible calendar timestamps", () => {
  const grants = [{ ...base.grants[0], expires_at: "2026-02-30T00:00:00Z" }];
  assert.equal(evaluateCapabilityRequest({ ...base, grants }).decision, "DENY");
});

test("rejects malformed evaluation timestamp", () => {
  const result = evaluateCapabilityRequest({ ...base, now: "2026-12-09 20:00:00" });
  assert.equal(result.reason, "invalid_request");
});

test("accepts fractional seconds with a numeric UTC offset", () => {
  const result = evaluateCapabilityRequest({
    ...base,
    now: "2026-12-09T15:00:00.125-05:00",
    grants: [{
      ...base.grants[0],
      valid_from: "2026-12-01T00:00:00.000Z",
      expires_at: "2027-01-01T00:00:00.000+00:00"
    }]
  });
  assert.equal(result.decision, "ALLOW");
});

test("rejects invalid month, day, leap day, clock time, and UTC offset", () => {
  for (const now of [
    "2026-13-01T00:00:00Z",
    "2026-04-31T00:00:00Z",
    "2025-02-29T00:00:00Z",
    "2026-12-09T24:00:00Z",
    "2026-12-09T20:00:00+24:00",
    "2026-12-09T20:00:00+00:60"
  ]) {
    assert.equal(evaluateCapabilityRequest({ ...base, now }).reason, "invalid_request", now);
  }
});

test("rejects whitespace-only principal, issuer, operation, and resource identifiers", () => {
  assert.equal(evaluateCapabilityRequest({
    ...base, principal: { ...base.principal, principal_id: "   " }
  }).reason, "principal_not_verified");
  assert.equal(evaluateCapabilityRequest({
    ...base, principal: { ...base.principal, issuer: " " }
  }).reason, "principal_not_verified");
  assert.equal(evaluateCapabilityRequest({
    ...base, operation: { ...base.operation, operation_id: " " }
  }).reason, "operation_not_enabled_or_invalid");
  assert.equal(evaluateCapabilityRequest({
    ...base, resource: { ...base.resource, resource_id: " " }
  }).reason, "invalid_resource_scope");
});

test("rejects empty, whitespace-only, and duplicate required capabilities", () => {
  for (const required_capabilities of [[], [""], ["   "], ["repo.file.read", "repo.file.read"]]) {
    assert.equal(evaluateCapabilityRequest({
      ...base, operation: { ...base.operation, required_capabilities }
    }).reason, "operation_not_enabled_or_invalid");
  }
});

test("rejects blank mode and malformed trusted issuer configuration", () => {
  assert.equal(evaluateCapabilityRequest({ ...base, mode: " " }).reason, "invalid_request");
  assert.equal(evaluateCapabilityRequest({ ...base, trustedIssuers: [" "] }).reason, "invalid_request");
});

test("does not turn a policy allow into execution authorization", () => {
  const result = evaluateCapabilityRequest(base);
  assert.equal(result.decision, "ALLOW");
  assert.equal(Object.hasOwn(result, "execution_authorized"), false);
});


test("treats the grant valid_from instant as inclusive", () => {
  const grant = { ...base.grants[0], valid_from: base.now };
  assert.equal(evaluateCapabilityRequest({ ...base, grants: [grant] }).decision, "ALLOW");
});

test("treats the grant expires_at instant as exclusive", () => {
  const grant = { ...base.grants[0], expires_at: base.now };
  assert.equal(evaluateCapabilityRequest({ ...base, grants: [grant] }).decision, "DENY");
});

test("ignores an expired deny grant and preserves a valid allow grant", () => {
  const expiredDeny = {
    ...base.grants[0],
    grant_id: "grant-expired-deny",
    effect: "deny",
    valid_from: "2026-12-01T00:00:00Z",
    expires_at: "2026-12-09T19:59:59Z"
  };
  const result = evaluateCapabilityRequest({ ...base, grants: [...base.grants, expiredDeny] });
  assert.equal(result.decision, "ALLOW");
});

test("ignores a revoked deny grant and preserves a valid allow grant", () => {
  const revokedDeny = {
    ...base.grants[0],
    grant_id: "grant-revoked-deny",
    effect: "deny",
    status: "revoked"
  };
  const result = evaluateCapabilityRequest({ ...base, grants: [...base.grants, revokedDeny] });
  assert.equal(result.decision, "ALLOW");
});


test("blocks live mode even when an otherwise matching live grant exists", () => {
  const liveOperation = { ...base.operation, allowed_modes: ["live"] };
  const liveGrant = { ...base.grants[0], mode: "live" };
  const result = evaluateCapabilityRequest({
    ...base, operation: liveOperation, mode: "live", grants: [liveGrant]
  });
  assert.equal(result.decision, "DENY");
  assert.equal(result.reason, "live_mode_blocked");
});

test("rejects unsupported execution modes", () => {
  const result = evaluateCapabilityRequest({ ...base, mode: "production" });
  assert.equal(result.decision, "DENY");
  assert.equal(result.reason, "invalid_request");
});


test("does not treat caller role or identity_verified claims as principal evidence", () => {
  const principal = {
    principal_id: "member-1",
    status: "active",
    issuer: "identity.example.test",
    role: "admin",
    identity_verified: true
  };
  const result = evaluateCapabilityRequest({ ...base, principal });
  assert.equal(result.decision, "DENY");
  assert.equal(result.reason, "principal_not_verified");
});

test("does not treat an untrusted issuer string as verified principal evidence", () => {
  const principal = {
    ...base.principal,
    issuer: "untrusted.example.test",
    evidence_status: "verified"
  };
  const result = evaluateCapabilityRequest({ ...base, principal });
  assert.equal(result.decision, "DENY");
  assert.equal(result.reason, "principal_not_verified");
});
