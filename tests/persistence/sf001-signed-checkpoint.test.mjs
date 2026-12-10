import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import {
  signSf001Checkpoint,
  verifySf001CheckpointSignature
} from "../../src/persistence/sf001-signed-checkpoint.mjs";

const checkpoint = {
  format: "SF-001-INDEPENDENT-CHECKPOINT-001",
  ledger_format: "SF-001-LEDGER-001",
  sequence: 3,
  head_hash: "a".repeat(64),
  entry_count: 3
};

function keys() {
  return generateKeyPairSync("ed25519");
}

test("signs and verifies an SF-001 checkpoint with Ed25519", () => {
  const pair = keys();
  const signed = signSf001Checkpoint({
    checkpoint,
    keyId: "sf001-checkpoint-key-001",
    privateKey: pair.privateKey
  });
  assert.equal(signed.algorithm, "Ed25519");
  assert.equal(
    verifySf001CheckpointSignature({
      signedCheckpoint: signed,
      resolvePublicKey: keyId => keyId === "sf001-checkpoint-key-001" ? pair.publicKey : null
    }).status,
    "valid"
  );
});

test("detects checkpoint tampering after signing", () => {
  const pair = keys();
  const signed = signSf001Checkpoint({
    checkpoint,
    keyId: "sf001-checkpoint-key-001",
    privateKey: pair.privateKey
  });
  const altered = {
    ...signed,
    checkpoint: { ...signed.checkpoint, sequence: 4, entry_count: 4 }
  };
  assert.equal(
    verifySf001CheckpointSignature({
      signedCheckpoint: altered,
      resolvePublicKey: () => pair.publicKey
    }).status,
    "invalid_signature"
  );
});

test("does not accept an unknown signing key", () => {
  const pair = keys();
  const signed = signSf001Checkpoint({
    checkpoint,
    keyId: "sf001-checkpoint-key-001",
    privateKey: pair.privateKey
  });
  assert.equal(
    verifySf001CheckpointSignature({
      signedCheckpoint: signed,
      resolvePublicKey: () => null
    }).status,
    "unknown_key"
  );
});

test("rejects malformed envelopes and invalid checkpoint fields", () => {
  const pair = keys();
  assert.throws(() => signSf001Checkpoint({
    checkpoint: { ...checkpoint, entry_count: 2 },
    keyId: "sf001-checkpoint-key-001",
    privateKey: pair.privateKey
  }), /invalid SF-001 checkpoint/);
  const result = verifySf001CheckpointSignature({
    signedCheckpoint: { format: "SF-001-SIGNED-CHECKPOINT-001", algorithm: "RSA", signature: "x" },
    resolvePublicKey: () => pair.publicKey
  });
  assert.equal(result.status, "invalid");
});

test("rejects non-canonical base64 signature strings", () => {
  const pair = keys();
  const signed = signSf001Checkpoint({
    checkpoint,
    keyId: "sf001-checkpoint-key-001",
    privateKey: pair.privateKey
  });
  const result = verifySf001CheckpointSignature({
    signedCheckpoint: { ...signed, signature: signed.signature + " " },
    resolvePublicKey: () => pair.publicKey
  });
  assert.equal(result.status, "invalid");
});

test("requires runtime key material and a valid key identifier", () => {
  assert.throws(() => signSf001Checkpoint({
    checkpoint, keyId: "bad", privateKey: keys().privateKey
  }), /keyId/);
  assert.throws(() => signSf001Checkpoint({
    checkpoint, keyId: "sf001-checkpoint-key-001"
  }), /privateKey/);
});


import { createSf001Ledger } from "../../src/persistence/sf001-ledger.mjs";
import { createSf001SignedCheckpointService } from "../../src/persistence/sf001-signed-checkpoint.mjs";

function memoryLedgerStore() {
  const entries = [];
  return {
    entries,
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

test("integrates ledger checkpoint recording and verification", async () => {
  const ledger = createSf001Ledger({ store: memoryLedgerStore() });
  const pair = keys();
  const keyring = new Map([["sf001-key-active-001", { publicKey: pair.publicKey, status: "active" }]]);
  const service = createSf001SignedCheckpointService({
    ledger,
    checkpointStore: memoryCheckpointStore(),
    signingKey: { keyId: "sf001-key-active-001", privateKey: pair.privateKey },
    resolveVerificationKey: keyId => keyring.get(keyId) ?? null
  });
  await ledger.append({ event_id: "signed-service-event-001", payload: { amount_minor: 125 } });
  const signed = await service.record();
  assert.equal(signed.checkpoint.sequence, 1);
  assert.equal((await service.verify()).status, "valid");
});

test("supports key rotation while preserving retired-key verification", async () => {
  const ledger = createSf001Ledger({ store: memoryLedgerStore() });
  const checkpointStore = memoryCheckpointStore();
  const oldPair = keys();
  const newPair = keys();
  const keyring = new Map([
    ["sf001-key-old-001", { publicKey: oldPair.publicKey, status: "active" }],
    ["sf001-key-new-001", { publicKey: newPair.publicKey, status: "active" }]
  ]);
  const oldService = createSf001SignedCheckpointService({
    ledger, checkpointStore,
    signingKey: { keyId: "sf001-key-old-001", privateKey: oldPair.privateKey },
    resolveVerificationKey: keyId => keyring.get(keyId) ?? null
  });
  await ledger.append({ event_id: "rotation-event-001", payload: { phase: "old-key" } });
  await oldService.record();

  keyring.set("sf001-key-old-001", { publicKey: oldPair.publicKey, status: "retired" });
  const rotatedService = createSf001SignedCheckpointService({
    ledger, checkpointStore,
    signingKey: { keyId: "sf001-key-new-001", privateKey: newPair.privateKey },
    resolveVerificationKey: keyId => keyring.get(keyId) ?? null
  });
  assert.equal((await rotatedService.verify()).key_status, "retired");
  await ledger.append({ event_id: "rotation-event-002", payload: { phase: "new-key" } });
  const rotated = await rotatedService.record();
  assert.equal(rotated.key_id, "sf001-key-new-001");
  assert.equal((await rotatedService.verify()).key_status, "active");
});

test("rejects checkpoints signed by a revoked key", async () => {
  const ledger = createSf001Ledger({ store: memoryLedgerStore() });
  const pair = keys();
  const checkpointStore = memoryCheckpointStore();
  const keyring = new Map([["sf001-key-revoked-001", { publicKey: pair.publicKey, status: "active" }]]);
  const service = createSf001SignedCheckpointService({
    ledger, checkpointStore,
    signingKey: { keyId: "sf001-key-revoked-001", privateKey: pair.privateKey },
    resolveVerificationKey: keyId => keyring.get(keyId) ?? null
  });
  await ledger.append({ event_id: "revocation-event-001", payload: { value: true } });
  await service.record();
  keyring.set("sf001-key-revoked-001", { publicKey: pair.publicKey, status: "revoked" });
  assert.equal((await service.verify()).status, "revoked_key");
  await assert.rejects(service.record(), /not trusted/);
});

test("refuses to sign a checkpoint when the ledger chain is corrupted", async () => {
  const store = memoryLedgerStore();
  const ledger = createSf001Ledger({ store });
  const pair = keys();
  const service = createSf001SignedCheckpointService({
    ledger,
    checkpointStore: memoryCheckpointStore(),
    signingKey: { keyId: "sf001-key-active-002", privateKey: pair.privateKey },
    resolveVerificationKey: keyId => keyId === "sf001-key-active-002"
      ? { publicKey: pair.publicKey, status: "active" }
      : null
  });
  await ledger.append({ event_id: "corrupt-signed-event-001", payload: { value: 1 } });
  store.entries[0].payload.value = 2;
  await assert.rejects(service.record(), /invalid SF-001 ledger/);
});
