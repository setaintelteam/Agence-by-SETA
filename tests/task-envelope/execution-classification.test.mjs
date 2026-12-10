import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateTaskEnvelope, upgradeTaskEnvelopeToV1_1 } from "../../src/task-envelope/validate.mjs";

const v1 = JSON.parse(readFileSync(new URL("../../examples/task-envelope/test-only-example.json", import.meta.url), "utf8"));
const v1_1 = JSON.parse(readFileSync(new URL("../../examples/task-envelope/test-only-v1.1-example.json", import.meta.url), "utf8"));

test("continues to accept unchanged v1.0.0 envelopes", () => {
  assert.deepEqual(validateTaskEnvelope(v1), { valid: true, errors: [] });
});

test("accepts v1.1.0 with explicit simulation classification", () => {
  assert.deepEqual(validateTaskEnvelope(v1_1), { valid: true, errors: [] });
});

test("requires execution classification in v1.1.0", () => {
  const input = { ...v1_1 };
  delete input.execution_classification;
  const result = validateTaskEnvelope(input);
  assert.ok(result.errors.some((error) => error.path === "$.execution_classification" && error.code === "required"));
});

test("rejects execution classification added to v1.0.0", () => {
  const result = validateTaskEnvelope({
    ...v1,
    execution_classification: { classification_version: "1.0.0", execution_class: "simulation" }
  });
  assert.ok(result.errors.some((error) => error.code === "field_not_supported_for_version"));
});

test("rejects unsupported execution classes", () => {
  const result = validateTaskEnvelope({
    ...v1_1,
    execution_classification: { classification_version: "1.0.0", execution_class: "gpu" }
  });
  assert.ok(result.errors.some((error) => error.path === "$.execution_classification.execution_class"));
});

test("physical classification requires an evidence reference", () => {
  const result = validateTaskEnvelope({
    ...v1_1,
    execution_classification: { classification_version: "1.0.0", execution_class: "physical" }
  });
  assert.ok(result.errors.some((error) => error.code === "physical_class_requires_evidence_reference"));
});

test("physical evidence reference is only a structural pointer, not authorization", () => {
  const result = validateTaskEnvelope({
    ...v1_1,
    execution_classification: {
      classification_version: "1.0.0",
      execution_class: "physical",
      evidence_refs: ["urn:evidence:unverified-pointer"]
    }
  });
  assert.equal(result.valid, true);
  assert.equal(result.valid && v1_1.authorization.decision, "TEST_ONLY");
});

test("explicit migration maps legacy v1.0.0 to unknown", () => {
  const result = upgradeTaskEnvelopeToV1_1(v1);
  assert.equal(result.ok, true);
  assert.equal(result.envelope.envelope_version, "1.1.0");
  assert.deepEqual(result.envelope.execution_classification, {
    classification_version: "1.0.0",
    execution_class: "unknown"
  });
  assert.equal(v1.envelope_version, "1.0.0");
});

test("migration refuses invalid legacy envelopes", () => {
  const result = upgradeTaskEnvelopeToV1_1({ ...v1, task_id: "" });
  assert.equal(result.ok, false);
});

test("migration does not silently re-migrate v1.1.0", () => {
  const result = upgradeTaskEnvelopeToV1_1(v1_1);
  assert.equal(result.ok, false);
});
