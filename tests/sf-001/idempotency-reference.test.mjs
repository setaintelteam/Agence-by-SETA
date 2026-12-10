import test from "node:test";
import assert from "node:assert/strict";
import { createMemoryIdempotencyReference } from "../../src/sf-001/idempotency-reference.mjs";

const base = {
  namespace: "tenant-a",
  idempotencyKey: "task-001",
  requestFingerprint: "sha256:request-a"
};

test("first claim becomes owner and records in-progress state", () => {
  const model = createMemoryIdempotencyReference();
  const claim = model.claim(base);
  assert.equal(claim.disposition, "owner");
  assert.equal(claim.record.state, "in_progress");
  assert.ok(claim.record.claimId);
});

test("same key and fingerprint cannot create a second owner while in progress", () => {
  const model = createMemoryIdempotencyReference();
  const first = model.claim(base);
  const second = model.claim(base);
  assert.equal(second.disposition, "in_progress");
  assert.equal(second.record.claimId, first.record.claimId);
});

test("same key with a different fingerprint is rejected", () => {
  const model = createMemoryIdempotencyReference();
  model.claim(base);
  assert.throws(
    () => model.claim({ ...base, requestFingerprint: "sha256:changed" }),
    (error) => error.code === "IDEMPOTENCY_KEY_CONFLICT"
  );
});

test("completed outcome is replayed without creating another claim", () => {
  const model = createMemoryIdempotencyReference();
  const first = model.claim(base);
  model.complete({
    ...base, claimId: first.record.claimId,
    result: { status: "accepted", providerId: "p-1" }, evidenceRef: "audit-1"
  });
  const replay = model.claim(base);
  assert.equal(replay.disposition, "replay");
  assert.deepEqual(replay.record.result, { status: "accepted", providerId: "p-1" });
  assert.equal(replay.record.evidenceRef, "audit-1");
});

test("returned result data cannot mutate the stored completed outcome", () => {
  const model = createMemoryIdempotencyReference();
  const first = model.claim(base);
  model.complete({ ...base, claimId: first.record.claimId, result: { nested: { value: 1 } } });
  const read = model.inspect(base);
  read.result.nested.value = 99;
  assert.equal(model.inspect(base).result.nested.value, 1);
});

test("claim owner mismatch and illegal duplicate completion are rejected", () => {
  const model = createMemoryIdempotencyReference();
  const first = model.claim(base);
  assert.throws(() => model.complete({ ...base, claimId: "not-owner", result: true }), /claim_owner_mismatch/);
  model.complete({ ...base, claimId: first.record.claimId, result: true });
  assert.throws(() => model.complete({ ...base, claimId: first.record.claimId, result: false }), /claim_owner_mismatch|claim_not_in_progress/);
});

test("uncertain outcome blocks retry until reconciliation", () => {
  const model = createMemoryIdempotencyReference();
  const first = model.claim(base);
  model.markOutcomeUnknown({
    ...base, claimId: first.record.claimId, reason: "provider timeout"
  });
  assert.equal(model.claim(base).disposition, "outcome_unknown");
  assert.throws(() => model.resolveOutcomeUnknown({
    ...base, resolution: "completed"
  }), /result is required/);
});

test("reconciliation to completed creates deterministic replay", () => {
  const model = createMemoryIdempotencyReference();
  const first = model.claim(base);
  model.markOutcomeUnknown({ ...base, claimId: first.record.claimId, reason: "timeout" });
  model.resolveOutcomeUnknown({
    ...base, resolution: "completed", result: { providerStatus: "done" }, evidenceRef: "provider-check-1"
  });
  assert.equal(model.claim(base).disposition, "replay");
});

test("reconciliation proving no side effect permits a new claim", () => {
  const model = createMemoryIdempotencyReference();
  const first = model.claim(base);
  model.markOutcomeUnknown({ ...base, claimId: first.record.claimId, reason: "timeout" });
  model.resolveOutcomeUnknown({
    ...base, resolution: "failed_retryable", failure: { reason: "provider confirms no operation" }
  });
  const retry = model.claim(base);
  assert.equal(retry.disposition, "owner");
  assert.notEqual(retry.record.claimId, first.record.claimId);
});

test("manual review remains blocked and cannot be claimed again", () => {
  const model = createMemoryIdempotencyReference();
  const first = model.claim(base);
  model.markOutcomeUnknown({ ...base, claimId: first.record.claimId, reason: "ambiguous" });
  model.resolveOutcomeUnknown({
    ...base, resolution: "manual_review", failure: { reason: "provider evidence unavailable" }
  });
  assert.equal(model.claim(base).disposition, "manual_review");
});

test("namespace isolation and required fields are enforced", () => {
  const model = createMemoryIdempotencyReference();
  const first = model.claim(base);
  const other = model.claim({ ...base, namespace: "tenant-b" });
  assert.equal(other.disposition, "owner");
  assert.notEqual(other.record.claimId, first.record.claimId);
  assert.throws(() => model.claim({ ...base, requestFingerprint: " " }));
  assert.equal(model.inspect({ ...base, namespace: "tenant-c" }), null);
});

test("no automatic expiry: uncertain claims remain visible", () => {
  const model = createMemoryIdempotencyReference();
  const first = model.claim(base);
  model.markOutcomeUnknown({ ...base, claimId: first.record.claimId, reason: "timeout" });
  assert.equal(model.inspect(base).state, "outcome_unknown");
});
