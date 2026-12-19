import test from "node:test";
import assert from "node:assert/strict";
import { validateRegistry } from "../../src/product-registry/validate.mjs";

const emptyRegistry = {
  schema_version: "1.0.0",
  registry_id: "REG-2026-00001",
  generated_at: "2026-12-19T00:00:00Z",
  products: []
};

const validProduct = {
  product_id: "SETA-CORE-SW-0001",
  name: "Example internal utility",
  family: "CORE",
  class: "SW",
  description: "Test fixture only; not an allocated or released SETA product.",
  lifecycle_state: "SPECIFIED",
  owner_of_record: "UNCONFIRMED",
  product_steward: "TEST_STEWARD",
  created_date: "2026-12-19",
  last_reviewed: "2026-12-19",
  license_status: "PENDING_REVIEW",
  brand_status: "PENDING_REVIEW",
  current_version: "0.1.0",
  hardware_model: null,
  hardware_revision: null,
  firmware_release: null,
  repository_url: null,
  evidence_refs: [],
  notes: ["Automated test fixture; not a live catalog entry."]
};

test("accepts the intentionally empty initial registry", () => {
  assert.deepEqual(validateRegistry(emptyRegistry), []);
});

test("accepts a complete early-stage record", () => {
  assert.deepEqual(validateRegistry({ ...emptyRegistry, products: [validProduct] }), []);
});

test("rejects malformed and duplicate product identifiers", () => {
  const registry = { ...emptyRegistry, products: [
    { ...validProduct, product_id: "NOT-A-VALID-ID" },
    { ...validProduct }
  ] };
  const errors = validateRegistry(registry);
  assert.ok(errors.some(e => e.includes("permanent Product ID format")));
  assert.ok(errors.some(e => e.includes("must be unique")));
});

test("rejects unsupported lifecycle states and invalid dates", () => {
  const errors = validateRegistry({ ...emptyRegistry, products: [
    { ...validProduct, lifecycle_state: "SHIPPED", created_date: "2026-02-30" }
  ] });
  assert.ok(errors.some(e => e.includes("lifecycle_state")));
  assert.ok(errors.some(e => e.includes("real YYYY-MM-DD date")));
});

test("requires evidence before a product can be marked released or supported", () => {
  const errors = validateRegistry({ ...emptyRegistry, products: [
    { ...validProduct, lifecycle_state: "RELEASED", evidence_refs: [] }
  ] });
  assert.ok(errors.some(e => e.includes("require at least one evidence reference")));
});

test("rejects malformed top-level registry data", () => {
  const errors = validateRegistry({ ...emptyRegistry, registry_id: "bad", products: {} });
  assert.ok(errors.some(e => e.includes("REG-YYYY-NNNNN")));
  assert.ok(errors.some(e => e.includes("must be an array")));
});
