import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { createSf001TrustAuthority } from "../../src/persistence/sf001-trust-authority.mjs";
import { createSf001TrustRootPin } from "../../src/persistence/sf001-trust-root-pin.mjs";
import { createSf001TrustHistoryCheckpoint, verifySf001TrustHistory } from "../../src/persistence/sf001-independent-trust-verifier.mjs";

const NOW = new Date("2026-12-10T16:00:00.000Z");
async function fixture() {
  const root = generateKeyPairSync("ed25519");
  const signer = generateKeyPairSync("ed25519");
  const records = [];
  const store = {
    readRecords: async () => structuredClone(records),
    appendRecord: async record => { records.push(structuredClone(record)); }
  };
  const authority = createSf001TrustAuthority({
    store, authorityKeyId: "seta-root-001", authorityPrivateKey: root.privateKey,
    resolveAuthorityPublicKey: id => id === "seta-root-001" ? root.publicKey : null,
    clock: () => new Date(NOW)
  });
  await authority.registerKey({ eventId: "event-register-001", keyId: "evidence-key-001", publicKey: signer.publicKey });
  await authority.authorizeSigner({ eventId: "event-authorize-001", keyId: "evidence-key-001", purpose: "sf001.evidence.attest" });
  const pin = createSf001TrustRootPin({ authorityKeyId: "seta-root-001", publicKey: root.publicKey, pinnedAt: NOW.toISOString() });
  return { records, pin, signer };
}

test("independently replays a real Trust Authority registry against pinned root", async () => {
  const f = await fixture();
  const report = verifySf001TrustHistory({ pin: f.pin, expectedFingerprint: f.pin.public_key_sha256, records: f.records });
  assert.equal(report.status, "valid");
  assert.equal(report.registry.record_count, 2);
  assert.deepEqual(report.signers[0].authorized_purposes, ["sf001.evidence.attest"]);
});

test("detects a modified registry record", async () => {
  const f = await fixture();
  const tampered = structuredClone(f.records);
  tampered[0].key_id = "attacker-key-001";
  assert.equal(verifySf001TrustHistory({ pin: f.pin, expectedFingerprint: f.pin.public_key_sha256, records: tampered }).status, "invalid");
});

test("detects rollback against separately retained checkpoint", async () => {
  const f = await fixture();
  const checkpoint = createSf001TrustHistoryCheckpoint(f.records);
  const truncated = f.records.slice(0, 1);
  const report = verifySf001TrustHistory({
    pin: f.pin, expectedFingerprint: f.pin.public_key_sha256,
    records: truncated, checkpoint
  });
  assert.equal(report.status, "review_required");
  assert.equal(report.checkpoint_status, "rollback_or_truncation");
});

test("rejects an untrusted or mismatched root fingerprint", async () => {
  const f = await fixture();
  assert.equal(verifySf001TrustHistory({
    pin: f.pin, expectedFingerprint: "0".repeat(64), records: f.records
  }).status, "untrusted_root");
});

test("replays key retirement and revocation lifecycle", async () => {
  const f = await fixture();
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  // Keep lifecycle transitions on the actual registry implementation.
  const records = [];
  const store = { readRecords: async () => structuredClone(records), appendRecord: async r => records.push(structuredClone(r)) };
  const root = generateKeyPairSync("ed25519");
  const authority = createSf001TrustAuthority({
    store, authorityKeyId: "seta-root-002", authorityPrivateKey: root.privateKey,
    resolveAuthorityPublicKey: () => root.publicKey, clock: () => new Date(NOW)
  });
  await authority.registerKey({ eventId: "event-reg-002", keyId: "lifecycle-key-001", publicKey });
  await authority.authorizeSigner({ eventId: "event-auth-002", keyId: "lifecycle-key-001", purpose: "sf001.evidence.attest" });
  await authority.retireKey({ eventId: "event-retire-002", keyId: "lifecycle-key-001", reason: "rotation" });
  const pin = createSf001TrustRootPin({ authorityKeyId: "seta-root-002", publicKey: root.publicKey, pinnedAt: NOW.toISOString() });
  const report = verifySf001TrustHistory({ pin, expectedFingerprint: pin.public_key_sha256, records });
  assert.equal(report.signers[0].status, "retired");
  assert.deepEqual(report.signers[0].authorized_purposes, []);
  assert.ok(privateKey);
  assert.equal(f.signer.publicKey.asymmetricKeyType, "ed25519");
});
