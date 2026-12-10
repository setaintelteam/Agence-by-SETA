import test from "node:test";
import assert from "node:assert/strict";
import { createIdentityBoundary } from "../../src/identity/boundary.mjs";

const now = 1_797_000_000_000;
const claims = {
  iss: "https://identity.example.test",
  sub: "member-001",
  aud: ["agence-test", "other-service"],
  iat: Math.floor(now / 1000) - 60,
  exp: Math.floor(now / 1000) + 300,
  jti: "credential-001"
};
const makeBoundary = (result = { verified: true, claims }) =>
  createIdentityBoundary({
    issuer: "https://identity.example.test",
    audience: "agence-test",
    clock: () => now,
    verifyCredential: async credential => credential === "opaque-test-credential" ? result : { verified: false }
  });

test("requires an injected trusted verifier and explicit issuer/audience", () => {
  assert.throws(() => createIdentityBoundary(), /trusted_verify_credential_function_required/);
  assert.throws(() => createIdentityBoundary({ verifyCredential: async () => ({}) }), /expected_issuer_required/);
});

test("returns a normalized verified principal without exposing the credential", async () => {
  const result = await makeBoundary().authenticate("opaque-test-credential");
  assert.equal(result.authenticated, true);
  assert.equal(result.principal.subject, "member-001");
  assert.equal(result.principal.verified, true);
  assert.equal("credential" in result.principal, false);
  assert.equal(Object.isFrozen(result.principal), true);
});

test("rejects missing credentials and unverified claims", async () => {
  assert.equal((await makeBoundary().authenticate("")).error, "credential_required");
  assert.equal((await makeBoundary().authenticate("wrong")).error, "credential_not_verified");
});

test("rejects issuer and audience substitution", async () => {
  assert.equal((await makeBoundary({ verified: true, claims: { ...claims, iss: "attacker" } })
    .authenticate("opaque-test-credential")).error, "issuer_mismatch");
  assert.equal((await makeBoundary({ verified: true, claims: { ...claims, aud: ["other"] } })
    .authenticate("opaque-test-credential")).error, "audience_mismatch");
});

test("rejects expired, future, revoked, and incomplete credentials", async () => {
  assert.equal((await makeBoundary({ verified: true, claims: { ...claims, exp: Math.floor(now / 1000) } })
    .authenticate("opaque-test-credential")).error, "credential_expired");
  assert.equal((await makeBoundary({ verified: true, claims: { ...claims, iat: Math.floor(now / 1000) + 5 } })
    .authenticate("opaque-test-credential")).error, "credential_not_yet_valid");
  assert.equal((await makeBoundary({ verified: true, revoked: true, claims })
    .authenticate("opaque-test-credential")).error, "credential_revoked");
  const incomplete = { ...claims }; delete incomplete.jti;
  assert.equal((await makeBoundary({ verified: true, claims: incomplete })
    .authenticate("opaque-test-credential")).error, "required_claim_missing");
});

test("converts verifier exceptions to a closed failure result", async () => {
  const boundary = createIdentityBoundary({
    issuer: claims.iss, audience: "agence-test", clock: () => now,
    verifyCredential: async () => { throw new Error("private verifier detail"); }
  });
  const result = await boundary.authenticate("opaque-test-credential");
  assert.equal(result.authenticated, false);
  assert.equal(result.error, "credential_verification_failed");
});
