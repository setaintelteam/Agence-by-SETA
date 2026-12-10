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
