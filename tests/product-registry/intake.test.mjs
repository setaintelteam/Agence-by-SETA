import test from "node:test";
import assert from "node:assert/strict";
import { validateIntake, findDuplicateProducts, allocateProductId, validateLifecycleTransition, createDecisionEvent } from "../../src/product-registry/intake.mjs";

const approved = {
  intake_id: "INT-2026-00001",
  submitted_at: "2026-12-19T12:00:00Z",
  submitted_by: "TEST_SUBMITTER",
  name: "Example product",
  family: "CORE",
  class: "SW",
  description: "Automated fixture only.",
  proposed_owner: "UNCONFIRMED",
  proposed_steward: "TEST_STEWARD",
  ownership_review: "CONFIRMED",
  license_review: "CLEARED",
  brand_review: "CLEARED",
  status: "APPROVED",
  evidence_refs: ["test://evidence/001"],
  decision_ref: "test://decisions/001",
  notes: []
};
const emptyRegistry = { products: [] };

test("accepts a fully reviewed intake with decision evidence", () => {
  assert.deepEqual(validateIntake(approved), []);
});

test("blocks approval when ownership, license or brand review is incomplete", () => {
  const errors = validateIntake({ ...approved, ownership_review: "PENDING", license_review: "RESTRICTED", brand_review: "PENDING" });
  assert.ok(errors.some(x => x.includes("ownership_review")));
  assert.ok(errors.some(x => x.includes("license_review")));
  assert.ok(errors.some(x => x.includes("brand_review")));
});

test("detects duplicate product names without case or whitespace sensitivity", () => {
  const matches = findDuplicateProducts({ name: " example   PRODUCT " }, { products: [{ name: "Example Product", product_id: "SETA-CORE-SW-0001" }] });
  assert.deepEqual(matches, ["SETA-CORE-SW-0001"]);
});

test("allocates the next unused ID only after approval", () => {
  const registry = { products: [{ product_id: "SETA-CORE-SW-0001", name: "Other" }, { product_id: "SETA-CORE-SW-0003", name: "Another" }] };
  assert.equal(allocateProductId(approved, registry), "SETA-CORE-SW-0002");
  assert.throws(() => allocateProductId({ ...approved, status: "IN_REVIEW" }, registry), /must be APPROVED/);
});

test("refuses allocation when the product name already exists", () => {
  assert.throws(() => allocateProductId(approved, { products: [{ name: "Example product", product_id: "SETA-CORE-SW-0001" }] }), /name already exists/);
});

test("enforces lifecycle transition rules and terminal retirement", () => {
  assert.equal(validateLifecycleTransition("IDEA", "SPECIFIED").valid, true);
  assert.equal(validateLifecycleTransition("IDEA", "RELEASED").valid, false);
  assert.equal(validateLifecycleTransition("RETIRED", "IDEA").valid, false);
});

test("creates an immutable, evidence-backed decision event", () => {
  const event = createDecisionEvent({ intake_id: "INT-2026-00001", decision: "APPROVED", actor: "REVIEWER", decided_at: "2026-12-19T12:30:00Z", evidence_ref: "test://decision/001" });
  assert.equal(Object.isFrozen(event), true);
  assert.equal(event.decision, "APPROVED");
  assert.throws(() => createDecisionEvent({ intake_id: "bad", decision: "APPROVED", actor: "x", decided_at: "2026-12-19", evidence_ref: "e" }), /valid intake_id/);
});
