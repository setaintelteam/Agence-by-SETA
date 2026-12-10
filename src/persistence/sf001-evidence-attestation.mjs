import { sign as cryptoSign, verify as cryptoVerify } from "node:crypto";

const FORMAT = "SF-001-EVIDENCE-ATTESTATION-001";
const ALGORITHM = "Ed25519";
const BUNDLE_FORMAT = "SF-001-EVIDENCE-BUNDLE-001";
const PURPOSE = "sf001.evidence.attest";
const KEY_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{2,127}$/;
const HASH = /^[a-f0-9]{64}$/;
const BASE64 = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
const DOMAIN = "SF-001-EVIDENCE-ATTESTATION-001\n";

function canonicalJson(value) {
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map(key =>
      JSON.stringify(key) + ":" + canonicalJson(value[key])
    ).join(",") + "}";
  }
  return JSON.stringify(value);
}

function validBundleReference(bundle) {
  return bundle && typeof bundle === "object" && !Array.isArray(bundle) &&
    bundle.format === BUNDLE_FORMAT && bundle.version === 1 &&
    typeof bundle.bundle_hash === "string" && HASH.test(bundle.bundle_hash);
}

function envelopeBody(envelope) {
  const { format, version, algorithm, purpose, key_id, bundle_format,
    bundle_version, bundle_hash, issued_at, time_source } = envelope;
  return { format, version, algorithm, purpose, key_id, bundle_format,
    bundle_version, bundle_hash, issued_at, time_source };
}

function validateEnvelope(attestation) {
  const expected = ["format", "version", "algorithm", "purpose", "key_id",
    "bundle_format", "bundle_version", "bundle_hash", "issued_at",
    "time_source", "signature"].sort();
  if (!attestation || typeof attestation !== "object" || Array.isArray(attestation)) return false;
  const actual = Object.keys(attestation).sort();
  return actual.length === expected.length && actual.every((key, i) => key === expected[i]) &&
    attestation.format === FORMAT && attestation.version === 1 &&
    attestation.algorithm === ALGORITHM && attestation.purpose === PURPOSE &&
    typeof attestation.key_id === "string" && KEY_ID.test(attestation.key_id) &&
    attestation.bundle_format === BUNDLE_FORMAT && attestation.bundle_version === 1 &&
    typeof attestation.bundle_hash === "string" && HASH.test(attestation.bundle_hash) &&
    typeof attestation.issued_at === "string" &&
    !Number.isNaN(Date.parse(attestation.issued_at)) &&
    new Date(attestation.issued_at).toISOString() === attestation.issued_at &&
    attestation.time_source === "caller_supplied_untrusted_clock" &&
    typeof attestation.signature === "string" && BASE64.test(attestation.signature) &&
    Buffer.from(attestation.signature, "base64").toString("base64") === attestation.signature;
}

export function signSf001EvidenceAttestation({ bundle, keyId, privateKey, clock = () => new Date() }) {
  if (!validBundleReference(bundle)) throw new TypeError("valid SF-001 evidence bundle reference is required");
  if (typeof keyId !== "string" || !KEY_ID.test(keyId)) throw new TypeError("invalid keyId");
  if (!privateKey) throw new TypeError("privateKey is required");
  const issuedAt = clock();
  if (!(issuedAt instanceof Date) || Number.isNaN(issuedAt.getTime())) {
    throw new TypeError("clock must return a valid Date");
  }
  const body = {
    format: FORMAT,
    version: 1,
    algorithm: ALGORITHM,
    purpose: PURPOSE,
    key_id: keyId,
    bundle_format: BUNDLE_FORMAT,
    bundle_version: 1,
    bundle_hash: bundle.bundle_hash,
    issued_at: issuedAt.toISOString(),
    time_source: "caller_supplied_untrusted_clock"
  };
  const signature = cryptoSign(null, Buffer.from(DOMAIN + canonicalJson(body), "utf8"), privateKey).toString("base64");
  return Object.freeze({ ...body, signature });
}

export function verifySf001EvidenceAttestation({ bundle, attestation, resolveVerificationKey }) {
  if (!validBundleReference(bundle)) return { status: "invalid_bundle_reference" };
  if (!validateEnvelope(attestation)) return { status: "invalid", reason: "attestation_envelope_malformed" };
  if (attestation.bundle_hash !== bundle.bundle_hash ||
      attestation.bundle_format !== bundle.format ||
      attestation.bundle_version !== bundle.version) {
    return { status: "bundle_mismatch", key_id: attestation.key_id };
  }
  if (typeof resolveVerificationKey !== "function") throw new TypeError("resolveVerificationKey(keyId) is required");
  return Promise.resolve().then(async () => {
    const keyRecord = await resolveVerificationKey(attestation.key_id);
    if (!keyRecord) return { status: "unknown_key", key_id: attestation.key_id };
    if (keyRecord.status === "revoked") return { status: "revoked_key", key_id: attestation.key_id };
    if (keyRecord.status !== "active" && keyRecord.status !== "retired") {
      return { status: "invalid_key_status", key_id: attestation.key_id };
    }
    const valid = cryptoVerify(null,
      Buffer.from(DOMAIN + canonicalJson(envelopeBody(attestation)), "utf8"),
      keyRecord.publicKey, Buffer.from(attestation.signature, "base64"));
    if (!valid) return { status: "invalid_signature", key_id: attestation.key_id };
    if (keyRecord.status === "active" && keyRecord.authorized !== true) {
      return { status: "unauthorized_key", key_id: attestation.key_id };
    }
    return {
      status: "valid",
      key_id: attestation.key_id,
      key_status: keyRecord.status,
      purpose: PURPOSE,
      bundle_hash: bundle.bundle_hash,
      timestamp_trust: "untrusted"
    };
  }).catch(() => ({ status: "verification_error", key_id: attestation.key_id }));
}

/** Trust Authority must be independently rooted and expose current key status and purpose authorization. */
export function createSf001EvidenceAttestationService({
  evidenceBundleService, trustAuthority, signingKey, clock = () => new Date()
}) {
  if (!evidenceBundleService || typeof evidenceBundleService.verifyBundle !== "function") {
    throw new TypeError("evidenceBundleService must implement verifyBundle(bundle)");
  }
  if (!trustAuthority || typeof trustAuthority.resolveVerificationKey !== "function" ||
      typeof trustAuthority.isSignerAuthorized !== "function") {
    throw new TypeError("trustAuthority must expose resolveVerificationKey() and isSignerAuthorized()");
  }
  if (!signingKey || typeof signingKey.keyId !== "string" || !signingKey.privateKey) {
    throw new TypeError("signingKey must contain keyId and privateKey");
  }

  return Object.freeze({
    async attest(bundle) {
      const bundleResult = evidenceBundleService.verifyBundle(bundle);
      if (bundleResult?.status !== "valid") throw new Error("refusing to attest an invalid evidence bundle");
      const key = await trustAuthority.resolveVerificationKey(signingKey.keyId);
      if (!key || key.status !== "active") throw new Error("attestation key is not registered and active");
      if (!(await trustAuthority.isSignerAuthorized(signingKey.keyId, PURPOSE))) {
        throw new Error("attestation key is not authorized for " + PURPOSE);
      }
      return signSf001EvidenceAttestation({ bundle, keyId: signingKey.keyId, privateKey: signingKey.privateKey, clock });
    },
    async verify(bundle, attestation) {
      const bundleResult = evidenceBundleService.verifyBundle(bundle);
      if (bundleResult?.status !== "valid") return { status: "invalid_bundle", reason: bundleResult?.reason ?? "bundle_not_valid" };
      return verifySf001EvidenceAttestation({
        bundle, attestation,
        resolveVerificationKey: async keyId => {
          const key = await trustAuthority.resolveVerificationKey(keyId);
          if (!key) return null;
          return {
            publicKey: key.publicKey,
            status: key.status,
            authorized: key.status === "active"
              ? await trustAuthority.isSignerAuthorized(keyId, PURPOSE)
              : false
          };
        }
      });
    }
  });
}

export const SF001_EVIDENCE_ATTESTATION_FORMAT = FORMAT;
export const SF001_EVIDENCE_ATTESTATION_PURPOSE = PURPOSE;
