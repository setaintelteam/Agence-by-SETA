import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import {
  createSf001TrustRootPin,
  verifySf001TrustRootPin
} from "../../src/persistence/sf001-trust-root-pin.mjs";
import { createSf001TrustAuthority } from "../../src/persistence/sf001-trust-authority.mjs";

const NOW = "2026-12-10T16:00:00.000Z";

test("pins a Trust Authority root using an externally comparable SPKI fingerprint", () => {
  const root = generateKeyPairSync("ed25519");
  const pin = createSf001TrustRootPin({
    authorityKeyId: "seta-root-001",
    publicKey: root.publicKey,
    pinnedAt: NOW
  });
  assert.equal(verifySf001TrustRootPin({
    pin, expectedFingerprint: pin.public_key_sha256
  }).status, "valid");
});

test("rejects a fingerprint that differs from the independently supplied pin", () => {
  const root = generateKeyPairSync("ed25519");
  const pin = createSf001TrustRootPin({
    authorityKeyId: "seta-root-001", publicKey: root.publicKey, pinnedAt: NOW
  });
  assert.equal(verifySf001TrustRootPin({
    pin, expectedFingerprint: "0".repeat(64)
  }).status, "external_fingerprint_mismatch");
});

test("rejects a modified public key and a non-Ed25519 key", () => {
  const root = generateKeyPairSync("ed25519");
  const other = generateKeyPairSync("ed25519");
  const pin = createSf001TrustRootPin({
    authorityKeyId: "seta-root-001", publicKey: root.publicKey, pinnedAt: NOW
  });
  const modified = { ...pin, public_key_spki: other.publicKey.export({ type: "spki", format: "pem" }) };
  assert.equal(verifySf001TrustRootPin({
    pin: modified, expectedFingerprint: pin.public_key_sha256
  }).status, "pin_fingerprint_mismatch");
  assert.throws(() => createSf001TrustRootPin({
    authorityKeyId: "seta-root-001",
    publicKey: generateKeyPairSync("rsa", { modulusLength: 2048 }).publicKey,
    pinnedAt: NOW
  }), /Ed25519/);
});

test("real Trust Authority registry accepts only its independently pinned root identity", async () => {
  const root = generateKeyPairSync("ed25519");
  const signer = generateKeyPairSync("ed25519");
  const records = [];
  const store = {
    readRecords: async () => structuredClone(records),
    appendRecord: async record => { records.push(structuredClone(record)); }
  };
  const authority = createSf001TrustAuthority({
    store,
    authorityKeyId: "seta-root-001",
    authorityPrivateKey: root.privateKey,
    resolveAuthorityPublicKey: id => id === "seta-root-001" ? root.publicKey : null,
    clock: () => new Date(NOW)
  });
  await authority.registerKey({ eventId: "evt-register-001", keyId: "evidence-key-001", publicKey: signer.publicKey });
  await authority.authorizeSigner({
    eventId: "evt-authorize-001", keyId: "evidence-key-001", purpose: "sf001.evidence.attest"
  });
  assert.equal((await authority.verify()).status, "valid");
  const pin = createSf001TrustRootPin({
    authorityKeyId: "seta-root-001", publicKey: root.publicKey, pinnedAt: NOW
  });
  assert.equal(verifySf001TrustRootPin({
    pin, expectedFingerprint: pin.public_key_sha256
  }).status, "valid");
  assert.equal(await authority.isSignerAuthorized("evidence-key-001", "sf001.evidence.attest"), true);
});
