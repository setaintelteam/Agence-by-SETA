import test from "node:test";
import assert from "node:assert/strict";
import { transitionCredential, allowedCredentialTransitions } from "../../src/identity/vera-credential-lifecycle.mjs";

const record = (status = "pending") => ({
  credential_id: "vera_SYNTHETICcredential0001",
  status,
  revoked_at: null,
});
const event = (to, overrides = {}) => ({
  to, actorRef: "actor_SYNTHETICreviewer01",
  reason: "Synthetic lifecycle test",
  at: "2026-12-15T12:00:00.000Z",
  ...overrides,
});

test("allows pending to active and returns an auditable event", () => {
  const result = transitionCredential(record(), event("active"));
  assert.equal(result.ok, true);
  assert.equal(result.credential.status, "active");
  assert.equal(result.auditEvent.from, "pending");
  assert.equal(result.auditEvent.to, "active");
});

test("allows suspension and reactivation before terminal status", () => {
  assert.equal(transitionCredential(record("active"), event("suspended")).credential.status, "suspended");
  assert.equal(transitionCredential(record("suspended"), event("active")).credential.status, "active");
});

test("revocation stamps revoked_at and cannot be reversed", () => {
  const revoked = transitionCredential(record("active"), event("revoked"));
  assert.equal(revoked.credential.revoked_at, "2026-12-15T12:00:00.000Z");
  assert.deepEqual(transitionCredential(revoked.credential, event("active")), {
    ok: false, reason: "transition_not_permitted"
  });
});

test("retired and revoked are terminal", () => {
  assert.deepEqual(allowedCredentialTransitions("revoked"), []);
  assert.deepEqual(allowedCredentialTransitions("retired"), []);
  assert.equal(transitionCredential(record("retired"), event("active")).ok, false);
});

test("rejects missing actor, reason, and timestamp", () => {
  for (const patch of [
    { actorRef: "" }, { reason: " " }, { at: "not-a-date" }
  ]) {
    assert.equal(transitionCredential(record("active"), event("suspended", patch)).ok, false);
  }
});

test("rejects unknown statuses and unsupported transitions", () => {
  assert.deepEqual(transitionCredential(record("unknown"), event("active")), {
    ok: false, reason: "unknown_current_status"
  });
  assert.deepEqual(transitionCredential(record("pending"), event("retired")), {
    ok: false, reason: "transition_not_permitted"
  });
});

test("does not mutate the original credential record", () => {
  const original = record("active");
  transitionCredential(original, event("revoked"));
  assert.equal(original.status, "active");
  assert.equal(original.revoked_at, null);
});
