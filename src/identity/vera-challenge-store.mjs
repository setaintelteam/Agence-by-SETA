import { randomBytes, randomUUID } from "node:crypto";

/**
 * Process-local reference implementation for synthetic tests and demos only.
 * Not durable, distributed, WebAuthn-verifying, or production authentication.
 */
export function createChallengeStore({
  expectedOrigin,
  rpId,
  ttlMs = 120_000,
  now = () => Date.now(),
  random = (size) => randomBytes(size),
} = {}) {
  if (typeof expectedOrigin !== "string" || !expectedOrigin.startsWith("https://")) {
    throw new TypeError("expectedOrigin must be an explicitly configured HTTPS origin");
  }
  if (typeof rpId !== "string" || !rpId.trim()) throw new TypeError("rpId is required");
  if (!Number.isSafeInteger(ttlMs) || ttlMs < 1_000 || ttlMs > 300_000) {
    throw new RangeError("ttlMs must be between 1000 and 300000");
  }

  const pending = new Map();

  function issue({ accountRef = null, purpose = "login" } = {}) {
    if (typeof purpose !== "string" || !/^[a-z][a-z0-9:_-]{0,63}$/.test(purpose)) {
      throw new TypeError("purpose must be a short normalized identifier");
    }
    const issuedAt = now();
    const challenge = random(32).toString("base64url");
    const challengeId = randomUUID();
    const record = {
      protocolVersion: "VERA-CHALLENGE-001",
      challengeId,
      challenge,
      issuedAt,
      expiresAt: issuedAt + ttlMs,
      origin: expectedOrigin,
      rpId,
      accountRef,
      purpose,
    };
    pending.set(challengeId, record);
    return Object.freeze({ ...record });
  }

  function consume(response) {
    if (!response || typeof response !== "object" || typeof response.challengeId !== "string") {
      return { ok: false, reason: "malformed_response" };
    }
    const record = pending.get(response.challengeId);
    if (!record) return { ok: false, reason: "unknown_or_replayed_challenge" };

    // Burn before validating: one response attempt per challenge, including failed attempts.
    pending.delete(response.challengeId);

    if (now() >= record.expiresAt) return { ok: false, reason: "expired" };
    if (response.challenge !== record.challenge) return { ok: false, reason: "challenge_mismatch" };
    if (response.origin !== record.origin) return { ok: false, reason: "origin_mismatch" };
    if (response.rpId !== record.rpId) return { ok: false, reason: "rp_id_mismatch" };
    if (response.purpose !== record.purpose) return { ok: false, reason: "purpose_mismatch" };

    // This validates envelope binding only. It does NOT verify an authenticator signature.
    return {
      ok: true,
      challengeId: record.challengeId,
      accountRef: record.accountRef,
      purpose: record.purpose,
      origin: record.origin,
      rpId: record.rpId,
    };
  }

  return Object.freeze({
    issue,
    consume,
    get pendingCount() { return pending.size; },
  });
}
