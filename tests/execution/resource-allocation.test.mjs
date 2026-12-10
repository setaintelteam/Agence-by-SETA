import test from "node:test";
import assert from "node:assert/strict";
import {
  createResourceAllocationRecord,
  normalizeResourceAllocationRecord
} from "../../src/execution/resource-allocation.mjs";

const classification = (execution_class) => ({
  classification_version: "1.0.0",
  execution_class
});

test("legacy allocation records remain unknown", () => {
  const result = normalizeResourceAllocationRecord({ allocation_id: "ALLOC-LEGACY" });
  assert.equal(result.valid, true);
  assert.equal(result.record.requested_execution_classification.execution_class, "unknown");
  assert.equal(result.record.observed_execution_classification.execution_class, "unknown");
});

test("preserves matching virtual classifications through allocation record creation", () => {
  const result = createResourceAllocationRecord({
    allocation_id: "ALLOC-VIRTUAL",
    requested_execution_classification: classification("virtual"),
    observed_execution_classification: classification("virtual"),
    resource_label: "ios-vgpu",
    target_fps: 120
  });
  assert.equal(result.valid, true);
  assert.equal(result.record.requested_execution_classification.execution_class, "virtual");
  assert.equal(result.record.observed_execution_classification.execution_class, "virtual");
});

test("rejects simulation-to-virtual substitution", () => {
  const result = createResourceAllocationRecord({
    allocation_id: "ALLOC-MISMATCH",
    requested_execution_classification: classification("simulation"),
    observed_execution_classification: classification("virtual")
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("execution_class_mismatch"));
});

test("rejects simulation-to-physical substitution", () => {
  const result = createResourceAllocationRecord({
    allocation_id: "ALLOC-MISMATCH",
    requested_execution_classification: classification("simulation"),
    observed_execution_classification: { ...classification("physical"), evidence_refs: ["evidence://unverified-pointer"] }
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("requested_physical_class_requires_evidence_reference") ||
    result.errors.includes("observed_physical_class_requires_evidence_reference"));
});

test("does not infer physical from labels, FPS, or resource quantities", () => {
  const result = normalizeResourceAllocationRecord({
    allocation_id: "ALLOC-LABEL",
    resource_label: "physical-gpu-4090",
    target_fps: 120
  });
  assert.equal(result.valid, true);
  assert.equal(result.record.observed_execution_classification.execution_class, "unknown");
});

test("rejects malformed target FPS rather than using it as execution evidence", () => {
  const result = createResourceAllocationRecord({
    allocation_id: "ALLOC-FPS",
    target_fps: -1
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("target_fps_must_be_non_negative_number"));
});

test("unknown legacy classification is not silently upgraded by an observed label", () => {
  const result = normalizeResourceAllocationRecord({
    allocation_id: "ALLOC-UNKNOWN",
    resource_label: "physical-device",
    target_fps: 120
  });
  assert.equal(result.record.requested_execution_classification.execution_class, "unknown");
  assert.equal(result.record.observed_execution_classification.execution_class, "unknown");
});

test("rejects virtual-to-physical substitution when both declarations are structurally complete", () => {
  const result = createResourceAllocationRecord({
    allocation_id: "ALLOC-VIRTUAL-PHYSICAL",
    requested_execution_classification: classification("virtual"),
    observed_execution_classification: {
      ...classification("physical"),
      evidence_refs: ["evidence://unverified-pointer"]
    }
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("execution_class_mismatch"));
});
