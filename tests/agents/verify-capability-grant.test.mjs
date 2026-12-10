import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { canonicalizeCapabilityGrantPayload, verifyCapabilityGrant } from "../../src/agents/verify-capability-grant.mjs";

const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const now = Date.parse("2026-12-10T12:00:00Z");
const payload = {
  grant_id: "GRANT-TEST-001",
  issuer_id: "SETA-TEST-ISSUER",
  key_id: "KEY-TEST-001",
  subject_agent_instance_id: "AGENT-RESEARCH-TEST-001",
  parent_agent_instance_id: "AGENT-ORCHESTRATOR-TEST-001",
  task_id: "TASK-RESEARCH-001",
  capability_refs: ["source.read", "evidence.record"],
  scope: { operation_ids: ["research.collect"], resource_ids: ["fixture-source-set-001"] },
  execution_class: "simulation",
  issued_at: "2026-12-10T11:00:00Z",
  expires_at: "2026-12-10T13:00:00Z"
};
const registry = {
  issuers: {
    "SETA-TEST-ISSUER": {
      status: "trusted",
      keys: { "KEY-TEST-001": publicKey.export({ type: "spki", format: "pem" }) },
      revoked_grant_ids: [],
      revocation_checked_at: "2026-12-10T11:59:00Z"
    }
  }
};
function signedGrant(overrides = {}) {
  const body = { ...payload, ...overrides };
  const signature = sign(null, Buffer.from(canonicalizeCapabilityGrantPayload(body)), privateKey).toString("base64");
  return { schema_version: "1.0.0", algorithm: "Ed25519", payload: body, signature };
}

test("verifies a signed grant only against injected trusted issuer and fresh revocation data", () => {
  const result = verifyCapabilityGrant(signedGrant(), registry, { now });
  assert.equal(result.valid, true, JSON.stringify(result.errors));
  assert.equal(result.cryptographically_verified, true);
  assert.equal(result.authorization_established, false);
});

test("fails closed when no trusted issuer registry is supplied", () => {
  const result = verifyCapabilityGrant(signedGrant(), {}, { now });
  assert.ok(result.errors.includes("issuer_not_trusted"));
  assert.equal(result.valid, false);
});

test("rejects caller-supplied verification claims and unknown envelope fields", () => {
  const grant = { ...signedGrant(), verified: true, authorization_established: true };
  const result = verifyCapabilityGrant(grant, registry, { now });
  assert.equal(result.valid, false);
  // Runtime verifier ignores untrusted claims; schema rejects extra fields.
  assert.equal(result.authorization_established, false);
});

test("rejects an invalid signature after payload tampering", () => {
  const grant = signedGrant();
  grant.payload.task_id = "TASK-FORGED";
  const result = verifyCapabilityGrant(grant, registry, { now });
  assert.ok(result.errors.includes("invalid_grant_signature"));
});

test("rejects an unknown key", () => {
  const result = verifyCapabilityGrant(signedGrant({ key_id: "UNKNOWN" }), registry, { now });
  assert.ok(result.errors.includes("trusted_issuer_key_not_found"));
});

test("rejects a revoked grant", () => {
  const revoked = structuredClone(registry);
  revoked.issuers["SETA-TEST-ISSUER"].revoked_grant_ids = ["GRANT-TEST-001"];
  const result = verifyCapabilityGrant(signedGrant(), revoked, { now });
  assert.ok(result.errors.includes("grant_revoked"));
});

test("rejects stale revocation data", () => {
  const stale = structuredClone(registry);
  stale.issuers["SETA-TEST-ISSUER"].revocation_checked_at = "2026-12-10T11:00:00Z";
  const result = verifyCapabilityGrant(signedGrant(), stale, { now });
  assert.ok(result.errors.includes("revocation_status_missing_or_stale"));
});

test("rejects expired and not-yet-valid grants", () => {
  assert.ok(verifyCapabilityGrant(signedGrant({ expires_at: "2026-12-10T11:30:00Z" }), registry, { now }).errors.includes("grant_expired"));
  assert.ok(verifyCapabilityGrant(signedGrant({ issued_at: "2026-12-10T13:00:00Z" }), registry, { now }).errors.includes("grant_not_yet_valid"));
});

test("rejects non-simulation grants and wildcard capability", () => {
  assert.ok(verifyCapabilityGrant(signedGrant({ execution_class: "physical" }), registry, { now }).errors.includes("execution_class_not_enabled"));
  assert.ok(verifyCapabilityGrant(signedGrant({ capability_refs: ["*"] }), registry, { now }).errors.includes("invalid_grant_capabilities"));
});

test("rejects a malformed or untrusted key without throwing", () => {
  const malformed = { issuers: { "SETA-TEST-ISSUER": { ...registry.issuers["SETA-TEST-ISSUER"], keys: { "KEY-TEST-001": "not-a-public-key" } } } };
  const result = verifyCapabilityGrant(signedGrant(), malformed, { now });
  assert.ok(result.errors.includes("grant_signature_verification_error"));
});
