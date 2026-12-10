import test from "node:test";
import assert from "node:assert/strict";
import { validateDelegation } from "../../src/agents/validate-delegation.mjs";

const parent = {
  agent_instance_id: "AGENT-ORCHESTRATOR-TEST-001",
  task_id: "TASK-ROOT-001",
  depth: 1,
  effective_capabilities: ["task.plan", "task.delegate", "source.read", "evidence.record"],
  denied_capabilities: ["production.dispatch", "secret.read"],
  scope: { operation_ids: ["research.collect", "task.plan"], resource_ids: ["fixture-source-set-001", "fixture-source-set-002"] },
  execution_class: "simulation",
  remaining_budget_units: 40,
  remaining_timeout_seconds: 800,
  expires_at: "2027-01-02T00:00:00Z"
};
const role = {
  allowed_capabilities: ["source.read", "evidence.record"],
  denied_capabilities: ["secret.read", "production.dispatch"]
};
const delegation = {
  schema_version: "1.0.0",
  delegation_id: "DELEGATION-TEST-001",
  parent_agent_instance_id: parent.agent_instance_id,
  child_agent_instance_id: "AGENT-RESEARCH-TEST-001",
  parent_task_id: parent.task_id,
  child_task_id: "TASK-RESEARCH-001",
  depth: 2,
  capability_refs: ["source.read", "evidence.record"],
  scope: { operation_ids: ["research.collect"], resource_ids: ["fixture-source-set-001"] },
  execution_class: "simulation",
  budget_units: 20,
  timeout_seconds: 600,
  expires_at: "2027-01-01T00:00:00Z",
  status: "proposed",
  dispatch_authorized: false
};

test("accepts a narrower proposed delegation but never establishes authorization", () => {
  const result = validateDelegation(delegation, parent, role);
  assert.equal(result.valid, true, JSON.stringify(result.errors));
  assert.equal(result.authorization_established, false);
  assert.equal(result.result_kind, "structural_consistency_only");
});

test("rejects a child capability not held by parent", () => {
  const child = { ...delegation, capability_refs: ["source.read", "repo.merge"] };
  assert.ok(validateDelegation(child, parent, role).errors.includes("capability_exceeds_parent"));
});

test("rejects a child capability not allowed by role", () => {
  const child = { ...delegation, capability_refs: ["task.delegate"] };
  assert.ok(validateDelegation(child, parent, role).errors.includes("capability_exceeds_role"));
});

test("rejects explicit denied capabilities", () => {
  const child = { ...delegation, capability_refs: ["source.read", "production.dispatch"] };
  assert.ok(validateDelegation(child, parent, role).errors.includes("explicitly_denied_capability_requested"));
});

test("rejects wildcard capabilities", () => {
  const child = { ...delegation, capability_refs: ["*"] };
  assert.ok(validateDelegation(child, parent, role).errors.includes("invalid_delegated_capabilities"));
});

test("rejects resource scope expansion", () => {
  const child = { ...delegation, scope: { ...delegation.scope, resource_ids: ["unapproved-resource"] } };
  assert.ok(validateDelegation(child, parent, role).errors.includes("scope_exceeds_parent_resource_ids"));
});

test("rejects operation scope expansion", () => {
  const child = { ...delegation, scope: { ...delegation.scope, operation_ids: ["external.write"] } };
  assert.ok(validateDelegation(child, parent, role).errors.includes("scope_exceeds_parent_operation_ids"));
});

test("rejects execution-class substitution", () => {
  const child = { ...delegation, execution_class: "physical" };
  assert.ok(validateDelegation(child, parent, role).errors.includes("execution_class_escalation_or_substitution"));
});

test("rejects excess budget and timeout", () => {
  const child = { ...delegation, budget_units: 50, timeout_seconds: 1000 };
  const errors = validateDelegation(child, parent, role).errors;
  assert.ok(errors.includes("delegated_budget_exceeds_parent_or_policy"));
  assert.ok(errors.includes("delegated_timeout_exceeds_parent_or_policy"));
});

test("rejects longer child expiry", () => {
  const child = { ...delegation, expires_at: "2027-01-03T00:00:00Z" };
  assert.ok(validateDelegation(child, parent, role).errors.includes("delegation_expiry_exceeds_parent"));
});

test("rejects parent identity or task reference mismatch", () => {
  const child = { ...delegation, parent_agent_instance_id: "FORGED", parent_task_id: "OTHER" };
  const errors = validateDelegation(child, parent, role).errors;
  assert.ok(errors.includes("parent_identity_reference_mismatch"));
  assert.ok(errors.includes("parent_task_scope_mismatch"));
});

test("rejects a delegation that attempts to authorize dispatch", () => {
  const child = { ...delegation, dispatch_authorized: true };
  assert.ok(validateDelegation(child, parent, role).errors.includes("delegation_cannot_authorize_dispatch"));
});

test("rejects virtual, physical, and unknown execution classes", () => {
  for (const execution_class of ["virtual", "physical", "unknown"]) {
    const result = validateDelegation({ ...delegation, execution_class }, parent, role);
    assert.ok(result.errors.includes("execution_class_not_enabled_for_agent_runtime"));
  }
});

test("rejects expired delegation", () => {
  const result = validateDelegation(
    { ...delegation, expires_at: "2026-01-01T00:00:00Z" },
    parent,
    role,
    { now: Date.parse("2026-12-10T00:00:00Z") }
  );
  assert.ok(result.errors.includes("delegation_or_parent_expired"));
});

test("rejects self-delegation", () => {
  const result = validateDelegation(
    { ...delegation, child_agent_instance_id: parent.agent_instance_id },
    parent,
    role
  );
  assert.ok(result.errors.includes("self_delegation_forbidden"));
});

test("rejects empty delegated scope", () => {
  const child = { ...delegation, scope: { operation_ids: [], resource_ids: [] } };
  const errors = validateDelegation(child, parent, role).errors;
  assert.ok(errors.includes("invalid_scope_operation_ids"));
  assert.ok(errors.includes("invalid_scope_resource_ids"));
});

test("rejects self task delegation", () => {
  const child = { ...delegation, child_task_id: parent.task_id };
  assert.ok(validateDelegation(child, parent, role).errors.includes("self_task_delegation_forbidden"));
});
