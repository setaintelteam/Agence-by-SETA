import test from "node:test";
import assert from "node:assert/strict";
import { createSf001RecoveryAuditContinuity } from "../../src/persistence/sf001-recovery-audit-continuity.mjs";

const ZERO = "0".repeat(64);
const NOW = new Date("2026-12-10T12:00:00.000Z");
const hash = n => String(n).padStart(64, "0");
const proposal = (id, action = "suspend_signer", expires = "2026-12-11T12:00:00.000Z") => ({
  proposal_id: id, action, target_id: "signer-key-001", reason: "test recovery",
  issued_at: "2026-12-09T12:00:00.000Z", expires_at: expires
});
const decision = (p, sequence = 1, authorized = true) => ({
  format: "SF-001-RECOVERY-AUTHORITY-001", sequence, proposal: p,
  approvals: [], threshold: 2, decision: authorized ? "authorized" : "denied",
  reason_code: authorized ? "quorum_met" : "quorum_not_met",
  previous_hash: ZERO, hash: hash(sequence)
});
const event = (id, action = "signer_unauthorized", sequence = 1, keyId = "signer-key-001", purpose = "sf001.checkpoint.sign") => ({
  format: "SF-001-TRUST-AUTHORITY-001", sequence, event_id: id,
  action, key_id: keyId, purpose, hash: hash(sequence)
});
function fixture({ recovery = [], trust = [], anchor = null, recoveryStatus = "valid", trustStatus = "valid" } = {}) {
  const state = { recovery, trust, anchor, recoveryStatus, trustStatus, writes: 0 };
  const recoveryAuthority = {
    verify: async () => ({ status: state.recoveryStatus }),
    readAuditLog: async () => structuredClone(state.recovery)
  };
  const trustAuthority = {
    verify: async () => ({ status: state.trustStatus }),
    readAuditLog: async () => structuredClone(state.trust)
  };
  const anchorStore = {
    read: async () => state.anchor === null ? null : structuredClone(state.anchor),
    write: async value => { state.anchor = structuredClone(value); state.writes += 1; }
  };
  return {
    state,
    auditor: createSf001RecoveryAuditContinuity({
      recoveryAuthority, trustAuthority, anchorStore, clock: () => new Date(NOW)
    })
  };
}

test("reports missing anchor and can establish first continuity anchor", async () => {
  const f = fixture();
  const report = await f.auditor.audit();
  assert.equal(report.status, "anchor_missing");
  const saved = await f.auditor.recordAnchor();
  assert.equal(saved.status, "anchored");
  assert.equal(f.state.writes, 1);
  assert.equal((await f.auditor.audit()).status, "valid");
});

test("classifies approved but unapplied proposal as pending", async () => {
  const f = fixture({ recovery: [decision(proposal("proposal-001"))] });
  const report = await f.auditor.audit();
  assert.equal(report.findings[0].status, "pending");
  assert.equal(report.status, "anchor_missing");
});

test("classifies an expired approved proposal with no execution", async () => {
  const f = fixture({
    recovery: [decision(proposal("proposal-002", "revoke_signer", "2026-12-09T12:00:00.000Z"))]
  });
  assert.equal((await f.auditor.audit()).findings[0].status, "expired_unexecuted");
});

test("reconciles a matching suspension event", async () => {
  const f = fixture({
    recovery: [decision(proposal("proposal-003"))],
    trust: [event("sf001-recovery-proposal-003")]
  });
  const report = await f.auditor.audit();
  assert.equal(report.findings[0].status, "executed");
  assert.equal(report.finding_counts.executed, 1);
});

test("detects action or target mismatch", async () => {
  const f = fixture({
    recovery: [decision(proposal("proposal-004", "revoke_signer"))],
    trust: [event("sf001-recovery-proposal-004", "signer_unauthorized")]
  });
  assert.equal((await f.auditor.audit()).findings[0].status, "execution_mismatch");
});

test("detects trust recovery event without an approved proposal", async () => {
  const f = fixture({ trust: [event("sf001-recovery-unknown-001")] });
  assert.equal((await f.auditor.audit()).findings[0].status, "orphan_execution_event");
});

test("routes root replacement intent to out-of-band review", async () => {
  const f = fixture({ recovery: [decision(proposal("proposal-005", "replace_root_authority"))] });
  assert.equal((await f.auditor.audit()).findings[0].status, "out_of_band_required");
});

test("rejects invalid source audit before producing a report", async () => {
  const f = fixture({ recoveryStatus: "invalid" });
  const report = await f.auditor.audit();
  assert.equal(report.status, "invalid");
  assert.equal(report.reason, "recovery_audit_invalid");
});

test("detects anchored truncation or divergent history", async () => {
  const prior = {
    format: "SF-001-RECOVERY-AUDIT-CONTINUITY-001", version: 1,
    recovery_sequence: 1, recovery_head_hash: hash(1),
    trust_sequence: 0, trust_head_hash: ZERO
  };
  const f = fixture({ anchor: prior });
  const report = await f.auditor.audit();
  assert.equal(report.status, "anchor_rollback_or_divergence");
});

test("refuses malformed and backwards anchor replacement", async () => {
  const malformed = fixture({ anchor: { format: "wrong" } });
  assert.equal((await malformed.auditor.recordAnchor()).status, "anchor_write_refused");
  assert.equal(malformed.state.writes, 0);

  const validPrior = {
    format: "SF-001-RECOVERY-AUDIT-CONTINUITY-001", version: 1,
    recovery_sequence: 1, recovery_head_hash: hash(1),
    trust_sequence: 0, trust_head_hash: ZERO
  };
  const backwards = fixture({ anchor: validPrior });
  const result = await backwards.auditor.recordAnchor();
  assert.equal(result.status, "anchor_write_refused");
  assert.equal(result.reason, "anchor_rollback_or_divergence");
  assert.equal(backwards.state.writes, 0);

  const f = fixture({ recovery: [decision(proposal("proposal-006"))] });
  const first = await f.auditor.recordAnchor();
  assert.equal(first.status, "anchored");
  assert.equal(f.state.anchor.recovery_sequence, 1);
});
