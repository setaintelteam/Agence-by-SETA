import { createHash, createPublicKey } from "node:crypto";

const FORMAT = "SF-001-TRUST-ROOT-PIN-001";
const VERSION = 1;
const KEY_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{2,127}$/;
const FINGERPRINT = /^[a-f0-9]{64}$/;

function fingerprint(publicKey) {
  const key = createPublicKey(publicKey);
  if (key.asymmetricKeyType !== "ed25519") {
    throw new TypeError("pinned trust root must be an Ed25519 public key");
  }
  const der = key.export({ type: "spki", format: "der" });
  return createHash("sha256").update(der).digest("hex");
}

/**
 * Creates a portable pin descriptor. Distribute the descriptor through an
 * independently authenticated channel; a self-published pin is not trust.
 */
export function createSf001TrustRootPin({ authorityKeyId, publicKey, pinnedAt }) {
  if (typeof authorityKeyId !== "string" || !KEY_ID.test(authorityKeyId)) {
    throw new TypeError("invalid authorityKeyId");
  }
  if (typeof pinnedAt !== "string" || Number.isNaN(Date.parse(pinnedAt)) ||
      new Date(pinnedAt).toISOString() !== pinnedAt) {
    throw new TypeError("pinnedAt must be a canonical ISO timestamp");
  }
  return Object.freeze({
    format: FORMAT,
    version: VERSION,
    authority_key_id: authorityKeyId,
    algorithm: "Ed25519",
    public_key_spki: createPublicKey(publicKey).export({ type: "spki", format: "pem" }),
    public_key_sha256: fingerprint(publicKey),
    pinned_at: pinnedAt,
    time_source: "caller_supplied_untrusted_clock"
  });
}

/** Verifies identity against a separately obtained fingerprint, not against the pin itself. */
export function verifySf001TrustRootPin({ pin, expectedFingerprint }) {
  if (!pin || typeof pin !== "object" || Array.isArray(pin) ||
      pin.format !== FORMAT || pin.version !== VERSION ||
      typeof pin.authority_key_id !== "string" || !KEY_ID.test(pin.authority_key_id) ||
      pin.algorithm !== "Ed25519" ||
      typeof pin.public_key_spki !== "string" ||
      typeof pin.public_key_sha256 !== "string" || !FINGERPRINT.test(pin.public_key_sha256) ||
      typeof expectedFingerprint !== "string" || !FINGERPRINT.test(expectedFingerprint)) {
    return { status: "invalid_pin" };
  }
  let actual;
  try {
    actual = fingerprint(pin.public_key_spki);
  } catch {
    return { status: "invalid_pin" };
  }
  if (actual !== pin.public_key_sha256) return { status: "pin_fingerprint_mismatch" };
  if (actual !== expectedFingerprint) {
    return { status: "external_fingerprint_mismatch", actual_fingerprint: actual };
  }
  return {
    status: "valid",
    authority_key_id: pin.authority_key_id,
    algorithm: "Ed25519",
    fingerprint: actual,
    timestamp_trust: "untrusted"
  };
}

export const SF001_TRUST_ROOT_PIN_FORMAT = FORMAT;
