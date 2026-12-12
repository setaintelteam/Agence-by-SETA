import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const schema = JSON.parse(readFileSync(new URL("../../schemas/longevity-parameter-record-001.schema.json", import.meta.url), "utf8"));
const registry = JSON.parse(readFileSync(new URL("../../docs/health-longevity/SETA-1000-PARAMETER-REGISTRY-001.template.json", import.meta.url), "utf8"));

test("registry template is valid JSON and intentionally empty", () => {
  assert.equal(registry.registryId, "SETA-1000-PARAMETER-REGISTRY-001");
  assert.deepEqual(registry.records, []);
});

test("schema requires provenance, target context, uncertainty, and review", () => {
  for (const key of ["recordId", "parameterName", "valueClass", "targetContext", "source", "extraction", "uncertainty", "review"]) {
    assert.ok(schema.required.includes(key), `missing required top-level field: ${key}`);
  }
  assert.ok(schema.properties.source.required.includes("licenseOrTerms"));
  assert.ok(schema.properties.extraction.required.includes("locationInSource"));
  assert.ok(schema.properties.uncertainty.required.includes("kind"));
});

test("value classes keep empirical data distinct from synthetic and assumed inputs", () => {
  assert.deepEqual(schema.properties.valueClass.enum, ["empirical", "synthetic_test_only", "assumption", "derived"]);
});

test("synthetic test-only records cannot be accepted for calibration", () => {
  const rule = schema.allOf.find((item) => item.if?.properties?.valueClass?.const === "synthetic_test_only");
  assert.ok(rule);
  assert.equal(rule.then.properties.review.properties.decision.not.const, "accepted_for_calibration");
});

test("empirical records must identify a recognized source type", () => {
  const rule = schema.allOf.find((item) => item.if?.properties?.valueClass?.const === "empirical");
  assert.ok(rule);
  assert.equal(rule.then.properties.source.properties.sourceType.not.const, "other");
});
