import test from "node:test";
import assert from "node:assert/strict";
import { normalizeExecutionClassification, assertExecutionClassMatch } from "../../src/execution/classification.mjs";

test("missing legacy classification normalizes to unknown", () => {
  assert.deepEqual(normalizeExecutionClassification(undefined), {
    valid: true,
    classification: { classification_version: "1.0.0", execution_class: "unknown" },
    errors: []
  });
});

test("explicit simulation and virtual classes are preserved", () => {
  for (const execution_class of ["simulation", "virtual"]) {
    const result = normalizeExecutionClassification({ classification_version: "1.0.0", execution_class });
    assert.equal(result.valid, true);
    assert.equal(result.classification.execution_class, execution_class);
  }
});

test("physical class requires an evidence reference", () => {
  const result = normalizeExecutionClassification({ classification_version: "1.0.0", execution_class: "physical" });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("physical_class_requires_evidence_reference"));
});

test("evidence references do not change the declared class", () => {
  const result = normalizeExecutionClassification({
    classification_version: "1.0.0", execution_class: "virtual", evidence_refs: ["urn:evidence:device"]
  });
  assert.equal(result.valid, true);
  assert.equal(result.classification.execution_class, "virtual");
});

test("unknown enum values and extra fields are rejected", () => {
  assert.equal(normalizeExecutionClassification({
    classification_version: "1.0.0", execution_class: "gpu", physical: true
  }).valid, false);
});

test("simulation cannot be relabeled as physical", () => {
  assert.deepEqual(assertExecutionClassMatch("simulation", "physical"), {
    valid: false, error: "execution_class_mismatch"
  });
});

test("matching execution classes are accepted", () => {
  assert.deepEqual(assertExecutionClassMatch("virtual", "virtual"), { valid: true });
});
