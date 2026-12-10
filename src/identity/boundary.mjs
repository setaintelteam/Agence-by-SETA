const REQUIRED_CLAIMS = ["iss", "sub", "aud", "iat", "exp", "jti"];

/**
 * Creates an identity boundary around a trusted credential verifier.
 *
 * The verifier is responsible for cryptographic validation (signature, issuer,
 * audience binding, key rotation and credential revocation lookup). This module
 * validates the verifier's normalized result; it does not authenticate credentials
 * by itself and deliberately ships without a provider implementation.
 */
export function createIdentityBoundary({ verifyCredential, issuer, audience, clock = () => Date.now() } = {}) {
  if (typeof verifyCredential !== "function") {
    throw new TypeError("trusted_verify_credential_function_required");
  }
  if (typeof issuer !== "string" || issuer.trim() === "") {
    throw new TypeError("expected_issuer_required");
  }
  if (typeof audience !== "string" || audience.trim() === "") {
    throw new TypeError("expected_audience_required");
  }

  return Object.freeze({
    async authenticate(credential) {
      if (typeof credential !== "string" || credential.length === 0) {
        return { authenticated: false, error: "credential_required", principal: null };
      }

      let result;
      try {
        result = await verifyCredential(credential);
      } catch {
        return { authenticated: false, error: "credential_verification_failed", principal: null };
      }
      if (!result || result.verified !== true || !result.claims || typeof result.claims !== "object") {
        return { authenticated: false, error: "credential_not_verified", principal: null };
      }

      const claims = result.claims;
      if (REQUIRED_CLAIMS.some(key => claims[key] === undefined || claims[key] === null)) {
        return { authenticated: false, error: "required_claim_missing", principal: null };
      }
      if (claims.iss !== issuer) {
        return { authenticated: false, error: "issuer_mismatch", principal: null };
      }
      const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
      if (!audiences.includes(audience)) {
        return { authenticated: false, error: "audience_mismatch", principal: null };
      }
      if (typeof claims.sub !== "string" || claims.sub.trim() === "" ||
          typeof claims.jti !== "string" || claims.jti.trim() === "") {
        return { authenticated: false, error: "invalid_subject_or_token_id", principal: null };
      }
      if (!Number.isFinite(claims.iat) || !Number.isFinite(claims.exp) ||
          (claims.nbf !== undefined && !Number.isFinite(claims.nbf))) {
        return { authenticated: false, error: "invalid_credential_timestamps", principal: null };
      }
      const now = Math.floor(clock() / 1000);
      if (claims.iat > now) {
        return { authenticated: false, error: "credential_not_yet_valid", principal: null };
      }
      if (claims.nbf !== undefined && claims.nbf > now) {
        return { authenticated: false, error: "credential_not_yet_valid", principal: null };
      }
      if (claims.exp <= now) {
        return { authenticated: false, error: "credential_expired", principal: null };
      }
      if (result.revoked === true) {
        return { authenticated: false, error: "credential_revoked", principal: null };
      }

      return {
        authenticated: true,
        error: null,
        principal: Object.freeze({
          verified: true,
          issuer: claims.iss,
          subject: claims.sub,
          tokenId: claims.jti,
          issuedAt: claims.iat,
          expiresAt: claims.exp,
          audience
        })
      };
    }
  });
}
