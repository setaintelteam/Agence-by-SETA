import { sign as cryptoSign, verify as cryptoVerify } from "node:crypto";

const FORMAT = "SF-001-SIGNED-CHECKPOINT-001";
const ALGORITHM = "Ed25519";
const CHECKPOINT_FORMAT = "SF-001-INDEPENDENT-CHECKPOINT-001";
const LEDGER_FORMAT = "SF-001-LEDGER-001";
const GENESIS_HASH = "0".repeat(64);
const HASH = /^[a-f0-9]{64}$/;
const KEY_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{2,127}$/;
const BASE64 = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

function canonicalJson(value) {
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map(key =>
      JSON.stringify(key) + ":" + canonicalJson(value[key])
    ).join(",") + "}";
  }
  return JSON.stringify(value);
}

function validCheckpoint(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const keys = Object.keys(value).sort();
  const expected = ["entry_count", "format", "head_hash", "ledger_format", "sequence"].sort();
  return keys.length === expected.length && keys.every((key, i) => key === expected[i]) &&
    value.format === CHECKPOINT_FORMAT && value.ledger_format === LEDGER_FORMAT &&
    Number.isSafeInteger(value.sequence) && value.sequence >= 0 &&
    value.entry_count === value.sequence &&
    typeof value.head_hash === "string" && HASH.test(value.head_hash) &&
    (value.sequence !== 0 || value.head_hash === GENESIS_HASH);
}

function signingBody({ format, algorithm, key_id, checkpoint }) {
  return canonicalJson({ format, algorithm, key_id, checkpoint });
}

/**
 * Signs a validated checkpoint using an externally managed Ed25519 private key.
 * Private keys are supplied at runtime and are never persisted by this module.
 */
export function signSf001Checkpoint({ checkpoint, keyId, privateKey }) {
  if (!validCheckpoint(checkpoint)) throw new TypeError("invalid SF-001 checkpoint");
  if (typeof keyId !== "string" || !KEY_ID.test(keyId)) {
    throw new TypeError("keyId must be a 3–128 character safe key identifier");
  }
  if (!privateKey) throw new TypeError("privateKey is required");
  const envelope = {
    format: FORMAT,
    algorithm: ALGORITHM,
    key_id: keyId,
    checkpoint: structuredClone(checkpoint)
  };
  const signature = cryptoSign(
    null,
    Buffer.from(signingBody(envelope), "utf8"),
    privateKey
  ).toString("base64");
  return Object.freeze({ ...envelope, signature });
}

/**
 * Resolves public keys from an external trust store. This function does not
 * establish trust in the resolver, key lifecycle, revocation, or key custody.
 */
export function verifySf001CheckpointSignature({ signedCheckpoint, resolvePublicKey }) {
  if (!signedCheckpoint || typeof signedCheckpoint !== "object" ||
      Array.isArray(signedCheckpoint)) {
    return { status: "invalid", reason: "signed checkpoint must be an object" };
  }
  const expected = ["algorithm", "checkpoint", "format", "key_id", "signature"].sort();
  const actual = Object.keys(signedCheckpoint).sort();
  if (actual.length !== expected.length || !actual.every((key, i) => key === expected[i]) ||
      signedCheckpoint.format !== FORMAT || signedCheckpoint.algorithm !== ALGORITHM ||
      typeof signedCheckpoint.key_id !== "string" || !KEY_ID.test(signedCheckpoint.key_id) ||
      !validCheckpoint(signedCheckpoint.checkpoint) ||
      typeof signedCheckpoint.signature !== "string" || !BASE64.test(signedCheckpoint.signature)) {
    return { status: "invalid", reason: "signed checkpoint envelope is malformed" };
  }
  if (typeof resolvePublicKey !== "function") {
    throw new TypeError("resolvePublicKey(keyId) is required");
  }
  try {
    const publicKey = resolvePublicKey(signedCheckpoint.key_id);
    if (!publicKey) return { status: "unknown_key", key_id: signedCheckpoint.key_id };
    const signatureBytes = Buffer.from(signedCheckpoint.signature, "base64");
    if (signatureBytes.toString("base64") !== signedCheckpoint.signature) {
      return { status: "invalid", reason: "signature is not canonical base64" };
    }
    const valid = cryptoVerify(
      null,
      Buffer.from(signingBody(signedCheckpoint), "utf8"),
      publicKey,
      signatureBytes
    );
    return valid
      ? { status: "valid", key_id: signedCheckpoint.key_id, algorithm: ALGORITHM }
      : { status: "invalid_signature", key_id: signedCheckpoint.key_id };
  } catch {
    return { status: "verification_error", key_id: signedCheckpoint.key_id };
  }
}
