import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { createSf001TrustAuthority, SF001_CHECKPOINT_SIGNING_PURPOSE } from "../../src/persistence/sf001-trust-authority.mjs";
import { createSf001Ledger } from "../../src/persistence/sf001-ledger.mjs";
import { createSf001GovernedCheckpointService } from "../../src/persistence/sf001-signed-checkpoint.mjs";

function memoryTrustStore() {
  const records = [];
  return {
    records,
    async readRecords() { return structuredClone(records); },
    async appendRecord(record) { records.push(structuredClone(record)); }
  };
}

function memoryLedgerStore() {
  const entries = [];
  return {
    async readEntries() { return structuredClone(entries); },
    async appendEntry(entry) { entries.push(structuredClone(entry)); }
  };
}

function memoryCheckpointStore() {
  let value = null;
  return {
    async read() { return value === null ? null : structuredClone(value); },
    async write(next) { value = structuredClone(next); }
  };
}

function authorityFixture() {
  const root = generateKeyPairSync("ed25519");
  const store = memoryTrustStore();
  const authority = createSf001TrustAuthority({
    store,
    authorityKeyId: "sf001-root-authority-001",
    authorityPrivateKey: root.privateKey,
    resolveAuthorityPublicKey: id => id === "sf001-root-authority-001" ? root.publicKey : null
  });
  return { root, store, authority };
}

test("registers a signer and separately authorizes checkpoint signing", async () => {
  const { authority } = authorityFixture();
  const signer = generateKeyPairSync("ed25519");
  await authority.registerKey({
    eventId: "registry-event-001",
    keyId: "sf001-checkpoint-signer-001",
    publicKey: signer.publicKey
  });
  assert.equal(await authority.isSignerAuthorized(
    "sf001-checkpoint-signer-001", SF001_CHECKPOINT_SIGNING_PURPOSE
  ), false);
  await authority.authorizeSigner({
    eventId: "registry-event-002",
    keyId: "sf001-checkpoint-signer-001",
    purpose: SF001_CHECKPOINT_SIGNING_PURPOSE
  });
  assert.equal(await authority.isSignerAuthorized(
    "sf001-checkpoint-signer-001", SF001_CHECKPOINT_SIGNING_PURPOSE
  ), true);
  assert.equal((await authority.resolveVerificationKey("sf001-checkpoint-signer-001")).status, "active");
  assert.equal((await authority.verify()).record_count, 2);
});

test("unauthorizes a purpose and retires a key without losing historical verification", async () => {
  const { authority } = authorityFixture();
  const signer = generateKeyPairSync("ed25519");
  await authority.registerKey({ eventId: "retire-001", keyId: "sf001-retiring-key-001", publicKey: signer.publicKey });
  await authority.authorizeSigner({
    eventId: "retire-002", keyId: "sf001-retiring-key-001", purpose: SF001_CHECKPOINT_SIGNING_PURPOSE
  });
  await authority.unauthorizeSigner({
    eventId: "retire-003", keyId: "sf001-retiring-key-001", purpose: SF001_CHECKPOINT_SIGNING_PURPOSE
  });
  assert.equal(await authority.isSignerAuthorized("sf001-retiring-key-001", SF001_CHECKPOINT_SIGNING_PURPOSE), false);
  await authority.authorizeSigner({
    eventId: "retire-004", keyId: "sf001-retiring-key-001", purpose: SF001_CHECKPOINT_SIGNING_PURPOSE
  });
  await authority.retireKey({
    eventId: "retire-005", keyId: "sf001-retiring-key-001", reason: "scheduled rotation"
  });
  const resolved = await authority.resolveVerificationKey("sf001-retiring-key-001");
  assert.equal(resolved.status, "retired");
  assert.equal(await authority.isSignerAuthorized("sf001-retiring-key-001", SF001_CHECKPOINT_SIGNING_PURPOSE), false);
  await assert.rejects(authority.authorizeSigner({
    eventId: "retire-006", keyId: "sf001-retiring-key-001", purpose: SF001_CHECKPOINT_SIGNING_PURPOSE
  }), /only active keys/);
});

test("revocation removes verification trust and signer authorization", async () => {
  const { authority } = authorityFixture();
  const signer = generateKeyPairSync("ed25519");
  await authority.registerKey({ eventId: "revoke-001", keyId: "sf001-revoked-key-001", publicKey: signer.publicKey });
  await authority.authorizeSigner({
    eventId: "revoke-002", keyId: "sf001-revoked-key-001", purpose: SF001_CHECKPOINT_SIGNING_PURPOSE
  });
  await authority.revokeKey({
    eventId: "revoke-003", keyId: "sf001-revoked-key-001", reason: "suspected private-key exposure"
  });
  assert.equal((await authority.resolveVerificationKey("sf001-revoked-key-001")).status, "revoked");
  assert.equal(await authority.isSignerAuthorized("sf001-revoked-key-001", SF001_CHECKPOINT_SIGNING_PURPOSE), false);
});

test("rejects unknown-key events, duplicate key IDs, and duplicate event IDs", async () => {
  const { authority } = authorityFixture();
  const signer = generateKeyPairSync("ed25519");
  await assert.rejects(authority.authorizeSigner({
    eventId: "unknown-001", keyId: "sf001-missing-key-001", purpose: SF001_CHECKPOINT_SIGNING_PURPOSE
  }), /unknown key/);
  await authority.registerKey({ eventId: "unique-001", keyId: "sf001-unique-key-001", publicKey: signer.publicKey });
  await assert.rejects(authority.registerKey({
    eventId: "unique-002", keyId: "sf001-unique-key-001", publicKey: signer.publicKey
  }), /cannot be registered more than once/);
  await assert.rejects(authority.registerKey({
    eventId: "unique-001", keyId: "sf001-another-key-001", publicKey: signer.publicKey
  }), /event_id already exists/);
});

test("detects tampering in the trust registry audit chain", async () => {
  const { authority, store } = authorityFixture();
  const signer = generateKeyPairSync("ed25519");
  await authority.registerKey({ eventId: "tamper-001", keyId: "sf001-tamper-key-001", publicKey: signer.publicKey });
  store.records[0].key_id = "sf001-altered-key-001";
  assert.equal((await authority.verify()).status, "invalid");
  await assert.rejects(authority.resolveVerificationKey("sf001-tamper-key-001"), /trust authority/);
});

test("governed checkpoint service requires explicit signer authorization", async () => {
  const { authority } = authorityFixture();
  const signer = generateKeyPairSync("ed25519");
  await authority.registerKey({
    eventId: "governed-001", keyId: "sf001-governed-signer-001", publicKey: signer.publicKey
  });
  const ledger = createSf001Ledger({ store: memoryLedgerStore() });
  const service = createSf001GovernedCheckpointService({
    ledger,
    checkpointStore: memoryCheckpointStore(),
    trustAuthority: authority,
    signingKey: { keyId: "sf001-governed-signer-001", privateKey: signer.privateKey }
  });
  await ledger.append({ event_id: "governed-ledger-001", payload: { amount_minor: 500 } });
  await assert.rejects(service.record(), /not authorized/);
  await authority.authorizeSigner({
    eventId: "governed-002",
    keyId: "sf001-governed-signer-001",
    purpose: SF001_CHECKPOINT_SIGNING_PURPOSE
  });
  await service.record();
  assert.equal((await service.verify()).status, "valid");
  await authority.revokeKey({
    eventId: "governed-003",
    keyId: "sf001-governed-signer-001",
    reason: "test revocation"
  });
  assert.equal((await service.verify()).status, "revoked_key");
});
