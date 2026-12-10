import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { createSf001RecoveryAuthority, signSf001RecoveryApproval } from "../../src/persistence/sf001-recovery-authority.mjs";

function fixture() {
  const pairs = ["alpha", "bravo", "charlie"].map(() => generateKeyPairSync("ed25519"));
  const records = [];
  const store = {
    records,
    async readRecords() { return structuredClone(records); },
    async appendRecord(record) { records.push(structuredClone(record)); }
  };
  const authority = createSf001RecoveryAuthority({
    store,
    approvers: pairs.map((pair, i) => ({ approverId: ["recovery-alpha-001","recovery-bravo-001","recovery-charlie-001"][i], publicKey: pair.publicKey })),
    threshold: 2,
    clock: () => new Date("2026-12-10T12:00:00.000Z")
  });
  return { pairs, store, authority };
}
function proposal(id = "recovery-proposal-001", expires = "2026-12-11T00:00:00.000Z") {
  return {
    proposal_id: id,
    action: "revoke_signer",
    target_id: "sf001-signer-compromised-001",
    reason: "Suspected signing-key compromise",
    issued_at: "2026-12-10T11:00:00.000Z",
    expires_at: expires
  };
}
function approval(p, pair, id) {
  return signSf001RecoveryApproval({ proposal: p, approverId: id, privateKey: pair.privateKey });
}

test("authorizes a recovery proposal only after two distinct valid approvals", async () => {
  const { pairs, authority } = fixture();
  const p = proposal();
  const result = await authority.evaluate({ proposal: p, approvals: [
    approval(p, pairs[0], "recovery-alpha-001"),
    approval(p, pairs[1], "recovery-bravo-001")
  ] });
  assert.equal(result.decision, "authorized");
  assert.equal(result.approval_count, 2);
  assert.equal((await authority.verify()).status, "valid");
});

test("denies proposals below quorum and records the decision", async () => {
  const { pairs, authority, store } = fixture();
  const p = proposal("recovery-proposal-low-quorum-001");
  const result = await authority.evaluate({ proposal: p, approvals: [
    approval(p, pairs[0], "recovery-alpha-001")
  ] });
  assert.equal(result.decision, "denied");
  assert.equal(result.reason_code, "quorum_not_met");
  assert.equal(store.records.length, 1);
});

test("rejects duplicate approvers, invalid signatures, and replayed proposals", async () => {
  const { pairs, authority } = fixture();
  const p = proposal();
  const a = approval(p, pairs[0], "recovery-alpha-001");
  await assert.rejects(authority.evaluate({ proposal: p, approvals: [a, a] }), /duplicate/);
  const bad = { ...a, signature: approval(proposal("other-proposal-001"), pairs[0], "recovery-alpha-001").signature };
  await assert.rejects(authority.evaluate({ proposal: p, approvals: [bad] }), /invalid/);
  const valid = [a, approval(p, pairs[1], "recovery-bravo-001")];
  await authority.evaluate({ proposal: p, approvals: valid });
  await assert.rejects(authority.evaluate({ proposal: p, approvals: valid }), /already been evaluated/);
});

test("expired proposal cannot receive authorization", async () => {
  const { pairs, authority } = fixture();
  const p = proposal("recovery-proposal-expired-001", "2026-12-10T11:30:00.000Z");
  const result = await authority.evaluate({ proposal: p, approvals: [
    approval(p, pairs[0], "recovery-alpha-001"),
    approval(p, pairs[1], "recovery-bravo-001")
  ] });
  assert.equal(result.decision, "denied");
  assert.equal(result.reason_code, "proposal_expired");
});

test("detects audit record tampering", async () => {
  const { pairs, authority, store } = fixture();
  const p = proposal();
  await authority.evaluate({ proposal: p, approvals: [
    approval(p, pairs[0], "recovery-alpha-001"),
    approval(p, pairs[1], "recovery-bravo-001")
  ] });
  store.records[0].proposal.target_id = "sf001-attacker-target-001";
  assert.equal((await authority.verify()).status, "invalid");
});

test("future-issued proposal is denied until its validity window begins", async () => {
  const pairs = ["alpha", "bravo"].map(() => generateKeyPairSync("ed25519"));
  const records = [];
  const authority = createSf001RecoveryAuthority({
    store: {
      async readRecords() { return structuredClone(records); },
      async appendRecord(record) { records.push(structuredClone(record)); }
    },
    approvers: pairs.map((pair, i) => ({ approverId: ["recovery-alpha-001","recovery-bravo-001"][i], publicKey: pair.publicKey })),
    threshold: 2,
    clock: () => new Date("2026-12-10T10:00:00.000Z")
  });
  const p = proposal("recovery-proposal-future-001");
  const result = await authority.evaluate({ proposal: p, approvals: [
    approval(p, pairs[0], "recovery-alpha-001"),
    approval(p, pairs[1], "recovery-bravo-001")
  ] });
  assert.equal(result.decision, "denied");
  assert.equal(result.reason_code, "proposal_not_yet_valid");
  assert.equal((await authority.verify()).status, "valid");
});
