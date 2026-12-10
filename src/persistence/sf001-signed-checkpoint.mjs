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


/**
 * End-to-end signed checkpoint service. checkpointStore persists signed
 * envelopes, not unsigned checkpoint bodies. The resolver returns
 * { publicKey, status: "active" | "retired" | "revoked" } or null.
 * Retired keys remain valid for historical verification; revoked keys do not.
 */
export function createSf001SignedCheckpointService({
  ledger,
  checkpointStore,
  signingKey,
  resolveVerificationKey,
  authorizeSigner
}) {
  if (!ledger || typeof ledger.verify !== "function" || typeof ledger.readAll !== "function") {
    throw new TypeError("ledger must implement verify() and readAll()");
  }
  if (!checkpointStore || typeof checkpointStore.read !== "function" ||
      typeof checkpointStore.write !== "function") {
    throw new TypeError("checkpointStore must implement read() and write(signedCheckpoint)");
  }
  if (!signingKey || typeof signingKey.keyId !== "string" || !signingKey.privateKey) {
    throw new TypeError("signingKey must contain keyId and privateKey");
  }
  if (typeof resolveVerificationKey !== "function") {
    throw new TypeError("resolveVerificationKey(keyId) is required");
  }
  if (authorizeSigner !== undefined && typeof authorizeSigner !== "function") {
    throw new TypeError("authorizeSigner(keyId, purpose) must be a function");
  }
  let queue = Promise.resolve();
  const serialize = operation => {
    const result = queue.then(operation);
    queue = result.catch(() => {});
    return result;
  };

  async function inspectStoredEnvelope() {
    const stored = await checkpointStore.read();
    if (stored === null || stored === undefined) return { status: "missing" };
    const keyRecord = stored.key_id ? await resolveVerificationKey(stored.key_id) : null;
    if (keyRecord?.status === "revoked") {
      return { status: "revoked_key", key_id: stored.key_id };
    }
    const signatureResult = verifySf001CheckpointSignature({
      signedCheckpoint: stored,
      resolvePublicKey: () => keyRecord &&
        (keyRecord.status === "active" || keyRecord.status === "retired")
        ? keyRecord.publicKey : null
    });
    if (signatureResult.status !== "valid") return signatureResult;
    return { status: "valid", signedCheckpoint: stored, signature: signatureResult };
  }

  return Object.freeze({
    record() {
      return serialize(async () => {
        const ledgerResult = await ledger.verify();
        if (!ledgerResult || ledgerResult.status !== "valid") {
          throw new Error("refusing to sign checkpoint for an invalid SF-001 ledger");
        }
        const entries = await ledger.readAll();
        const checkpoint = {
          format: CHECKPOINT_FORMAT,
          ledger_format: LEDGER_FORMAT,
          sequence: entries.length,
          head_hash: entries.at(-1)?.hash ?? GENESIS_HASH,
          entry_count: entries.length
        };
        const prior = await inspectStoredEnvelope();
        if (prior.status !== "missing" && prior.status !== "valid") {
          throw new Error("existing signed checkpoint is not trusted: " + prior.status);
        }
        if (prior.status === "valid") {
          const old = prior.signedCheckpoint.checkpoint;
          if (checkpoint.sequence < old.sequence) {
            throw new Error("refusing to move signed checkpoint backwards");
          }
          if (checkpoint.sequence === old.sequence && checkpoint.head_hash !== old.head_hash) {
            throw new Error("signed checkpoint conflict at an existing sequence");
          }
        }
        const signingRecord = await resolveVerificationKey(signingKey.keyId);
        if (!signingRecord || signingRecord.status !== "active") {
          throw new Error("signing key is not registered and active");
        }
        if (authorizeSigner && !(await authorizeSigner(signingKey.keyId, "sf001.checkpoint.sign"))) {
          throw new Error("signing key is not authorized for sf001.checkpoint.sign");
        }
        const signedCheckpoint = signSf001Checkpoint({
          checkpoint,
          keyId: signingKey.keyId,
          privateKey: signingKey.privateKey
        });
        await checkpointStore.write(structuredClone(signedCheckpoint));
        return signedCheckpoint;
      });
    },

    async verify() {
      const stored = await inspectStoredEnvelope();
      if (stored.status !== "valid") return stored;
      const ledgerResult = await ledger.verify();
      if (!ledgerResult || ledgerResult.status !== "valid") {
        return { status: "ledger_invalid", ledger_status: ledgerResult?.status ?? "unknown" };
      }
      const entries = await ledger.readAll();
      const checkpoint = stored.signedCheckpoint.checkpoint;
      const headHashAtCheckpoint = checkpoint.sequence === 0
        ? GENESIS_HASH
        : entries[checkpoint.sequence - 1]?.hash;
      if (entries.length < checkpoint.sequence || headHashAtCheckpoint !== checkpoint.head_hash) {
        return {
          status: "rollback_detected",
          checkpoint_sequence: checkpoint.sequence,
          current_sequence: entries.length
        };
      }
      return {
        status: "valid",
        key_id: stored.signedCheckpoint.key_id,
        key_status: (await resolveVerificationKey(stored.signedCheckpoint.key_id)).status,
        checkpoint_sequence: checkpoint.sequence,
        current_sequence: entries.length,
        checkpoint_is_current_head: entries.length === checkpoint.sequence
      };
    }
  });
}


/** Builds a checkpoint service whose signer authorization is enforced by SF-001 Trust Authority. */
export function createSf001GovernedCheckpointService({
  ledger,
  checkpointStore,
  trustAuthority,
  signingKey
}) {
  if (!trustAuthority ||
      typeof trustAuthority.resolveVerificationKey !== "function" ||
      typeof trustAuthority.isSignerAuthorized !== "function") {
    throw new TypeError("trustAuthority must expose resolveVerificationKey() and isSignerAuthorized()");
  }
  return createSf001SignedCheckpointService({
    ledger,
    checkpointStore,
    signingKey,
    resolveVerificationKey: keyId => trustAuthority.resolveVerificationKey(keyId),
    authorizeSigner: (keyId, purpose) => trustAuthority.isSignerAuthorized(keyId, purpose)
  });
}
