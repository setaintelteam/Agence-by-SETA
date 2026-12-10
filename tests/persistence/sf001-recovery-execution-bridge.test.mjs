import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { createSf001TrustAuthority, SF001_CHECKPOINT_SIGNING_PURPOSE } from "../../src/persistence/sf001-trust-authority.mjs";
import { createSf001RecoveryAuthority, signSf001RecoveryApproval } from "../../src/persistence/sf001-recovery-authority.mjs";
import { createSf001RecoveryExecutionBridge } from "../../src/persistence/sf001-recovery-execution-bridge.mjs";

function trustFixture() {
  const root = generateKeyPairSync("ed25519");
  const records = [];
  const store = {
    async readRecords() { return structuredClone(records); },
    async appendRecord(record) { records.push(structuredClone(record)); }
  };
  const authority = createSf001TrustAuthority({
    store,
    authorityKeyId: "sf001-bridge-root-authority-001",
    authorityPrivateKey: root.privateKey,
    resolveAuthorityPublicKey: id => id === "sf001-bridge-root-authority-001" ? root.publicKey : null
  });
  return { authority, records };
}
function recoveryFixture() {
  const pairs = [generateKeyPairSync("ed25519"), generateKeyPairSync("ed25519")];
  const records = [];
  const store = {
    async readRecords() { return structuredClone(records); },
    async appendRecord(record) { records.push(structuredClone(record)); }
  };
  const authority = createSf001RecoveryAuthority({
    store,
    approvers: pairs.map((pair, i) => ({
      approverId: ["recovery-bridge-alpha-001","recovery-bridge-bravo-001"][i],
      publicKey: pair.publicKey
    })),
    threshold: 2,
    clock: () => new Date("2026-12-10T12:00:00.000Z")
  });
  return { authority, pairs };
}
async function authorizeProposal(authority, pairs, action, id) {
  const proposal = {
    proposal_id: id,
    action,
    target_id: "sf001-bridge-target-key-001",
    reason: "Controlled recovery test",
    issued_at: "2026-12-10T11:00:00.000Z",
    expires_at: "2026-12-11T00:00:00.000Z"
  };
  const approvals = pairs.map((pair, i) => signSf001RecoveryApproval({
    proposal,
    approverId: ["recovery-bridge-alpha-001","recovery-bridge-bravo-001"][i],
    privateKey: pair.privateKey
  }));
  await authority.evaluate({ proposal, approvals });
  return proposal;
}
async function registerSigner(trustAuthority, id = "sf001-bridge-target-key-001") {
  const signer = generateKeyPairSync("ed25519");
  await trustAuthority.registerKey({ eventId: "bridge-register-" + id, keyId: id, publicKey: signer.publicKey });
  await trustAuthority.authorizeSigner({
    eventId: "bridge-authorize-" + id, keyId: id, purpose: SF001_CHECKPOINT_SIGNING_PURPOSE
  });
  return signer;
}
function bridge(recoveryAuthority, trustAuthority, authorizeOperator = async () => true) {
  return createSf001RecoveryExecutionBridge({
    recoveryAuthority, trustAuthority, authorizeOperator,
    clock: () => new Date("2026-12-10T13:00:00.000Z")
  });
}

test("executes quorum-approved signer suspension only after operator approval", async () => {
  const trust = trustFixture();
  await registerSigner(trust.authority);
  const recovery = recoveryFixture();
  await authorizeProposal(recovery.authority, recovery.pairs, "suspend_signer", "recovery-bridge-suspend-001");
  const result = await bridge(recovery.authority, trust.authority).execute({ proposalId: "recovery-bridge-suspend-001" });
  assert.equal(result.status, "applied");
  assert.equal(await trust.authority.isSignerAuthorized("sf001-bridge-target-key-001", SF001_CHECKPOINT_SIGNING_PURPOSE), false);
  assert.equal((await trust.authority.verify()).status, "valid");
});

test("executes key revocation and records it in the signed trust audit", async () => {
  const trust = trustFixture();
  await registerSigner(trust.authority);
  const recovery = recoveryFixture();
  await authorizeProposal(recovery.authority, recovery.pairs, "revoke_signer", "recovery-bridge-revoke-001");
  const result = await bridge(recovery.authority, trust.authority).execute({ proposalId: "recovery-bridge-revoke-001" });
  assert.equal(result.status, "applied");
  assert.equal((await trust.authority.resolveVerificationKey("sf001-bridge-target-key-001")).status, "revoked");
});

test("operator denial prevents every trust-registry mutation", async () => {
  const trust = trustFixture();
  await registerSigner(trust.authority);
  const recovery = recoveryFixture();
  await authorizeProposal(recovery.authority, recovery.pairs, "revoke_signer", "recovery-bridge-denied-001");
  const before = (await trust.authority.readAuditLog()).length;
  const result = await bridge(recovery.authority, trust.authority, async () => false)
    .execute({ proposalId: "recovery-bridge-denied-001" });
  assert.equal(result.status, "operator_denied");
  assert.equal((await trust.authority.readAuditLog()).length, before);
});

test("root authority replacement is routed out of band", async () => {
  const trust = trustFixture();
  const recovery = recoveryFixture();
  await authorizeProposal(recovery.authority, recovery.pairs, "replace_root_authority", "recovery-bridge-root-001");
  let asked = false;
  const result = await bridge(recovery.authority, trust.authority, async () => { asked = true; return true; })
    .execute({ proposalId: "recovery-bridge-root-001" });
  assert.equal(result.status, "out_of_band_required");
  assert.equal(asked, false);
  assert.equal((await trust.authority.readAuditLog()).length, 0);
});

test("refuses missing or denied proposals and rejects execution after expiry", async () => {
  const trust = trustFixture();
  await registerSigner(trust.authority);
  const recovery = recoveryFixture();
  await authorizeProposal(recovery.authority, recovery.pairs, "revoke_signer", "recovery-bridge-expired-001");
  const expired = createSf001RecoveryExecutionBridge({
    recoveryAuthority: recovery.authority,
    trustAuthority: trust.authority,
    authorizeOperator: async () => true,
    clock: () => new Date("2026-12-12T00:00:00.000Z")
  });
  assert.equal((await expired.execute({ proposalId: "recovery-bridge-expired-001" })).status, "proposal_outside_validity_window");
  assert.equal((await bridge(recovery.authority, trust.authority).execute({ proposalId: "recovery-not-found-001" })).status, "proposal_not_found");
});

test("reconciles retry from the deterministic trust event ID", async () => {
  const trust = trustFixture();
  await registerSigner(trust.authority);
  const recovery = recoveryFixture();
  await authorizeProposal(recovery.authority, recovery.pairs, "revoke_signer", "recovery-bridge-retry-001");
  const service = bridge(recovery.authority, trust.authority);
  assert.equal((await service.execute({ proposalId: "recovery-bridge-retry-001" })).status, "applied");
  assert.equal((await service.execute({ proposalId: "recovery-bridge-retry-001" })).status, "already_applied");
});
