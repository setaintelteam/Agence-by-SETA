import test from "node:test";
import assert from "node:assert/strict";
import { createChallengeStore } from "../../src/identity/vera-challenge-store.mjs";

function setup() {
  let clock = 1_800_000_000_000;
  const store = createChallengeStore({
    expectedOrigin: "https://workforce.example.invalid",
    rpId: "workforce.example.invalid",
    ttlMs: 60_000,
    now: () => clock,
  });
  return { store, advance: (ms) => { clock += ms; } };
}

function responseFor(challenge, overrides = {}) {
  return {
    challengeId: challenge.challengeId,
    challenge: challenge.challenge,
    origin: challenge.origin,
    rpId: challenge.rpId,
    purpose: challenge.purpose,
    ...overrides,
  };
}

test("issues unpredictable-looking 256-bit challenge material and binds envelope", () => {
  const { store } = setup();
  const issued = store.issue({ accountRef: "acct_SYNTHETICaccount00001" });
  assert.equal(issued.challenge.length > 30, true);
  assert.equal(issued.protocolVersion, "VERA-CHALLENGE-001");
  assert.equal(issued.rpId, "workforce.example.invalid");
  assert.equal(issued.origin, "https://workforce.example.invalid");
  assert.equal(issued.accountRef, "acct_SYNTHETICaccount00001");
});

test("accepts one correctly bound response then rejects replay", () => {
  const { store } = setup();
  const challenge = store.issue();
  assert.equal(store.consume(responseFor(challenge)).ok, true);
  assert.deepEqual(store.consume(responseFor(challenge)), {
    ok: false, reason: "unknown_or_replayed_challenge"
  });
});

test("rejects expired challenges", () => {
  const { store, advance } = setup();
  const challenge = store.issue();
  advance(60_000);
  assert.deepEqual(store.consume(responseFor(challenge)), { ok: false, reason: "expired" });
});

test("rejects origin, RP ID, challenge, and purpose mismatches", () => {
  for (const [field, value, reason] of [
    ["origin", "https://attacker.example.invalid", "origin_mismatch"],
    ["rpId", "attacker.example.invalid", "rp_id_mismatch"],
    ["challenge", "not-the-issued-challenge", "challenge_mismatch"],
    ["purpose", "account-recovery", "purpose_mismatch"],
  ]) {
    const { store } = setup();
    const challenge = store.issue({ purpose: "login" });
    assert.deepEqual(store.consume(responseFor(challenge, { [field]: value })), {
      ok: false, reason
    });
    assert.equal(store.pendingCount, 0, "failed attempts must burn their challenge");
  }
});

test("rejects malformed and unknown challenge identifiers", () => {
  const { store } = setup();
  assert.deepEqual(store.consume(null), { ok: false, reason: "malformed_response" });
  assert.deepEqual(store.consume({ challengeId: "missing" }), {
    ok: false, reason: "unknown_or_replayed_challenge"
  });
});

test("requires explicit HTTPS origin, RP ID, and bounded TTL", () => {
  assert.throws(() => createChallengeStore({ expectedOrigin: "http://localhost", rpId: "localhost" }));
  assert.throws(() => createChallengeStore({ expectedOrigin: "https://example.invalid" }));
  assert.throws(() => createChallengeStore({
    expectedOrigin: "https://example.invalid", rpId: "example.invalid", ttlMs: 999
  }));
});
