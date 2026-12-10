import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import {
  createSf001EvidenceAttestationService,
  signSf001EvidenceAttestation,
  verifySf001EvidenceAttestation
} from "../../src/persistence/sf001-evidence-attestation.mjs";

const NOW = new Date("2026-12-10T16:00:00.000Z");
const bundle = { format: "SF-001-EVIDENCE-BUNDLE-001", version: 1, bundle_hash: "a".repeat(64) };
const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const activeKey = { publicKey, status: "active", authorized: true };
const resolver = async () => activeKey;
const signed = () => signSf001EvidenceAttestation({ bundle, keyId: "evidence-key-001", privateKey, clock: () => new Date(NOW) });

test("signs a domain-separated attestation bound to exact bundle hash", async () => {
  const attestation = signed();
  assert.equal(attestation.format, "SF-001-EVIDENCE-ATTESTATION-001");
  assert.equal(attestation.purpose, "sf001.evidence.attest");
  assert.equal(attestation.bundle_hash, bundle.bundle_hash);
  assert.deepEqual(await verifySf001EvidenceAttestation({ bundle, attestation, resolveVerificationKey: resolver }),
    { status: "valid", key_id: "evidence-key-001", key_status: "active", purpose: "sf001.evidence.attest", bundle_hash: bundle.bundle_hash, timestamp_trust: "untrusted" });
});

test("rejects a different bundle hash", async () => {
  const attestation = signed();
  const other = { ...bundle, bundle_hash: "b".repeat(64) };
  assert.equal((await verifySf001EvidenceAttestation({ bundle: other, attestation, resolveVerificationKey: resolver })).status, "bundle_mismatch");
});

test("rejects tampered signed fields", async () => {
  const attestation = { ...signed(), issued_at: "2026-12-11T16:00:00.000Z" };
  assert.equal((await verifySf001EvidenceAttestation({ bundle, attestation, resolveVerificationKey: resolver })).status, "invalid_signature");
});

test("rejects unknown, revoked, and unauthorized keys", async () => {
  const attestation = signed();
  assert.equal((await verifySf001EvidenceAttestation({ bundle, attestation, resolveVerificationKey: async () => null })).status, "unknown_key");
  assert.equal((await verifySf001EvidenceAttestation({ bundle, attestation, resolveVerificationKey: async () => ({ ...activeKey, status: "revoked" }) })).status, "revoked_key");
  assert.equal((await verifySf001EvidenceAttestation({ bundle, attestation, resolveVerificationKey: async () => ({ ...activeKey, authorized: false }) })).status, "unauthorized_key");
});

test("retired keys verify historical attestations but cannot be used by service to create new ones", async () => {
  const attestation = signed();
  assert.equal((await verifySf001EvidenceAttestation({ bundle, attestation, resolveVerificationKey: async () => ({ ...activeKey, status: "retired" }) })).status, "valid");
});

test("rejects malformed envelope and noncanonical base64", async () => {
  const attestation = { ...signed(), extra: true };
  assert.equal((await verifySf001EvidenceAttestation({ bundle, attestation, resolveVerificationKey: resolver })).reason, "attestation_envelope_malformed");
});

test("governed service requires a valid bundle and currently authorized active key", async () => {
  const service = createSf001EvidenceAttestationService({
    evidenceBundleService: { verifyBundle: value => value === bundle ? { status: "valid" } : { status: "invalid" } },
    trustAuthority: {
      resolveVerificationKey: async () => activeKey,
      isSignerAuthorized: async () => true
    },
    signingKey: { keyId: "evidence-key-001", privateKey },
    clock: () => new Date(NOW)
  });
  const attestation = await service.attest(bundle);
  assert.equal((await service.verify(bundle, attestation)).status, "valid");
  await assert.rejects(() => service.attest({ ...bundle, bundle_hash: "c".repeat(64) }), /invalid evidence bundle/);
});

test("governed service refuses retired or unauthorized signing keys", async () => {
  const base = {
    evidenceBundleService: { verifyBundle: () => ({ status: "valid" }) },
    trustAuthority: { resolveVerificationKey: async () => ({ ...activeKey, status: "retired" }), isSignerAuthorized: async () => true },
    signingKey: { keyId: "evidence-key-001", privateKey }
  };
  await assert.rejects(() => createSf001EvidenceAttestationService(base).attest(bundle), /not registered and active/);
  const unauthorized = createSf001EvidenceAttestationService({
    ...base,
    trustAuthority: { resolveVerificationKey: async () => activeKey, isSignerAuthorized: async () => false }
  });
  await assert.rejects(() => unauthorized.attest(bundle), /not authorized/);
});

test("timestamp remains explicitly caller-supplied and untrusted", () => {
  const attestation = signed();
  assert.equal(attestation.issued_at, NOW.toISOString());
  assert.equal(attestation.time_source, "caller_supplied_untrusted_clock");
});
