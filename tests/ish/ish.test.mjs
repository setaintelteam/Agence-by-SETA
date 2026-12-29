import test from "node:test";
import assert from "node:assert/strict";
import { getIshRegistry, ISH_PROHIBITED_CAPABILITIES } from "../../src/ish/module-registry.mjs";
import { validateIshArtifact } from "../../src/ish/artifact-validator.mjs";
import { evaluateIshPermission, getIshPolicySummary } from "../../src/ish/policy.mjs";

const validArtifact = {
  artifact_id: "ISH-PROFILE-0001",
  artifact_type: "ish.profile",
  schema_version: "1.0.0",
  scope: { environment: "test", resource_id: "server-test-01" },
  lifecycle: "draft",
  provenance: { created_at: "2026-12-29T12:00:00.000Z", created_by: "TEST-OPERATOR", policy_version: "1.0.0" },
  content: { display_name: "Synthetic test profile", settings: {} }
};

test("ISH registry enables only read and validation foundations", () => {
  const registry = getIshRegistry();
  assert.equal(registry.product.id, "ish");
  assert.equal(registry.write_actions_enabled, false);
  assert.equal(registry.external_game_integrations, false);
  assert.deepEqual(registry.modules.filter(item => item.enabled).map(item => item.module_id), ["overview", "integrity", "artifacts"]);
});

test("ISH prohibited capability list contains no executable feature grants", () => {
  assert.ok(ISH_PROHIBITED_CAPABILITIES.includes("aimbot"));
  assert.ok(ISH_PROHIBITED_CAPABILITIES.includes("anti-cheat-bypass"));
});

test("valid draft artifact passes bounded validation", () => {
  assert.deepEqual(validateIshArtifact(validArtifact), { valid: true, errors: [] });
});

test("artifact validator rejects unknown properties", () => {
  const result = validateIshArtifact({ ...validArtifact, privileged: true });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.includes("unknown property")));
});

test("artifact validator rejects unsupported type and production activation is not implied", () => {
  const result = validateIshArtifact({ ...validArtifact, artifact_type: "ish.cheat-loader" });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("artifact_type is unsupported"));
});

test("artifact validator rejects malformed digest", () => {
  const result = validateIshArtifact({ ...validArtifact, provenance: { ...validArtifact.provenance, content_digest: "not-a-digest" } });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("provenance.content_digest must be a lowercase SHA-256 hex digest"));
});

test("policy denies missing grants by default", () => {
  assert.equal(evaluateIshPermission({ principal: "user-1", action: "profile.write", resourceId: "server-1" }).decision, "DENY");
  assert.equal(getIshPolicySummary().default_decision, "DENY");
});

test("policy allows only exact active, scoped, unexpired grant matches", () => {
  const grant = { lifecycle: "active", principal: "operator-1", resource_id: "server-1", actions: ["profile.read"], expires_at: "2027-01-01T00:00:00.000Z" };
  const allowed = evaluateIshPermission({ principal: "operator-1", action: "profile.read", resourceId: "server-1", grant, now: new Date("2026-12-29T12:00:00.000Z") });
  assert.equal(allowed.decision, "ALLOW");
  assert.equal(evaluateIshPermission({ principal: "operator-2", action: "profile.read", resourceId: "server-1", grant }).reason, "PRINCIPAL_MISMATCH");
  assert.equal(evaluateIshPermission({ principal: "operator-1", action: "profile.write", resourceId: "server-1", grant }).reason, "ACTION_NOT_GRANTED");
  assert.equal(evaluateIshPermission({ principal: "operator-1", action: "profile.read", resourceId: "server-2", grant }).reason, "RESOURCE_SCOPE_MISMATCH");
});

test("policy denies expired grants", () => {
  const grant = { lifecycle: "active", principal: "operator-1", resource_id: "server-1", actions: ["profile.read"], expires_at: "2026-12-01T00:00:00.000Z" };
  assert.equal(evaluateIshPermission({ principal: "operator-1", action: "profile.read", resourceId: "server-1", grant, now: new Date("2026-12-29T12:00:00.000Z") }).reason, "GRANT_EXPIRED");
});
