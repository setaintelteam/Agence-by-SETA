import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { canonicalizeCapabilityGrantPayload } from "../../src/agents/verify-capability-grant.mjs";
import { verifyCapabilityGrantChain } from "../../src/agents/verify-capability-grant-chain.mjs";

const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const now = Date.parse("2026-12-10T12:00:00Z");
const registry = { issuers: { ISSUER: {
  status: "trusted",
  keys: { KEY: publicKey.export({ type: "spki", format: "pem" }) },
  revoked_grant_ids: [],
  revocation_checked_at: "2026-12-10T11:59:00Z"
} } };
function makeGrant(overrides = {}) {
  const payload = {
    grant_id: "ROOT",
    issuer_id: "ISSUER",
    key_id: "KEY",
    subject_agent_instance_id: "ORCHESTRATOR",
    task_id: "TASK-ROOT",
    capability_refs: ["read", "record"],
    scope: { operation_ids: ["collect", "summarize"], resource_ids: ["source-a", "source-b"] },
    execution_class: "simulation",
    issued_at: "2026-12-10T11:00:00Z",
    expires_at: "2026-12-10T13:00:00Z",
    ...overrides
  };
  return { schema_version: "1.0.0", algorithm: "Ed25519", payload,
    signature: sign(null, Buffer.from(canonicalizeCapabilityGrantPayload(payload)), privateKey).toString("base64") };
}
const root = () => makeGrant();
const child = (overrides = {}) => makeGrant({
  grant_id: "CHILD",
  subject_agent_instance_id: "RESEARCHER",
  parent_agent_instance_id: "ORCHESTRATOR",
  parent_grant_id: "ROOT",
  parent_task_id: "TASK-ROOT",
  task_id: "TASK-CHILD",
  capability_refs: ["read"],
  scope: { operation_ids: ["collect"], resource_ids: ["source-a"] },
  issued_at: "2026-12-10T11:30:00Z",
  expires_at: "2026-12-10T12:30:00Z",
  ...overrides
});
const policy = { now };

test("accepts a signed and attenuated root-to-child chain", () => {
  const result = verifyCapabilityGrantChain([root(), child()], registry, policy);
  assert.equal(result.valid, true, JSON.stringify(result.errors));
  assert.deepEqual(result.verified_grant_ids, ["ROOT", "CHILD"]);
  assert.equal(result.authorization_established, false);
});

test("rejects an empty chain", () => {
  assert.ok(verifyCapabilityGrantChain([], registry, policy).errors.includes("grant_chain_required"));
});

test("rejects child grant without parent lineage fields", () => {
  const result = verifyCapabilityGrantChain([root(), makeGrant({ grant_id: "CHILD" })], registry, policy);
  assert.ok(result.errors.includes("grant_1_parent_grant_mismatch"));
});

test("rejects a forged parent grant reference", () => {
  const result = verifyCapabilityGrantChain([root(), child({ parent_grant_id: "OTHER" })], registry, policy);
  assert.ok(result.errors.includes("grant_1_parent_grant_mismatch"));
});

test("rejects parent agent and task mismatch", () => {
  const result = verifyCapabilityGrantChain([root(), child({ parent_agent_instance_id: "IMPOSTOR", parent_task_id: "OTHER" })], registry, policy);
  assert.ok(result.errors.includes("grant_1_parent_agent_mismatch"));
  assert.ok(result.errors.includes("grant_1_parent_task_mismatch"));
});

test("rejects capability escalation", () => {
  const result = verifyCapabilityGrantChain([root(), child({ capability_refs: ["read", "admin"] })], registry, policy);
  assert.ok(result.errors.includes("grant_1_capability_escalation"));
});

test("rejects operation and resource scope expansion", () => {
  const result = verifyCapabilityGrantChain([root(), child({
    scope: { operation_ids: ["collect", "delete"], resource_ids: ["source-a", "source-c"] }
  })], registry, policy);
  assert.ok(result.errors.includes("grant_1_operation_scope_escalation"));
  assert.ok(result.errors.includes("grant_1_resource_scope_escalation"));
});

test("rejects child expiry beyond parent expiry", () => {
  const result = verifyCapabilityGrantChain([root(), child({ expires_at: "2026-12-10T13:30:00Z" })], registry, policy);
  assert.ok(result.errors.includes("grant_1_expiry_exceeds_parent"));
});

test("rejects child issued before parent", () => {
  const result = verifyCapabilityGrantChain([root(), child({ issued_at: "2026-12-10T10:30:00Z" })], registry, policy);
  assert.ok(result.errors.includes("grant_1_issued_before_parent"));
});

test("rejects duplicate grant IDs and repeated subject identity", () => {
  const result = verifyCapabilityGrantChain([root(), child({ grant_id: "ROOT", subject_agent_instance_id: "ORCHESTRATOR" })], registry, policy);
  assert.ok(result.errors.includes("grant_1_duplicate_or_missing_id"));
  assert.ok(result.errors.includes("grant_1_subject_must_be_distinct"));
});

test("rejects a broken signature at any level", () => {
  const badChild = child();
  badChild.payload.task_id = "ALTERED";
  const result = verifyCapabilityGrantChain([root(), badChild], registry, policy);
  assert.ok(result.errors.some((error) => error.includes("invalid_grant_signature")));
});

test("rejects revoked grants in the chain", () => {
  const revoked = structuredClone(registry);
  revoked.issuers.ISSUER.revoked_grant_ids = ["CHILD"];
  const result = verifyCapabilityGrantChain([root(), child()], revoked, policy);
  assert.ok(result.errors.includes("grant_1:grant_revoked"));
});

test("does not establish execution authorization even for a valid chain", () => {
  const result = verifyCapabilityGrantChain([root(), child()], registry, policy);
  assert.equal(result.authorization_established, false);
});
