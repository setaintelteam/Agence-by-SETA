import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateMathRegistry } from "../scripts/validate-seta-math-registry.mjs";

const fixture = JSON.parse(readFileSync(new URL("../examples/seta-mathematical-language-registry/1.0.0.json", import.meta.url), "utf8"));

test("accepts the versioned SETA language and arithmetic registry", () => {
  const result = validateMathRegistry(fixture);
  assert.equal(result.valid, true, result.errors.join("\n"));
  assert.equal(fixture.languages.length, 15);
  assert.equal(fixture.arithmetic_systems.length, 19);
});

test("rejects duplicate language identifiers", () => {
  const copy = structuredClone(fixture);
  copy.languages.push(structuredClone(copy.languages[0]));
  assert.equal(validateMathRegistry(copy).valid, false);
});

test("rejects unresolved language and arithmetic dependencies", () => {
  const copy = structuredClone(fixture);
  copy.languages[0].depends_on.push("AR-NOT-REAL");
  assert.equal(validateMathRegistry(copy).valid, false);
});

test("records maturity structurally without treating it as proof of implementation", () => {
  const copy = structuredClone(fixture);
  const vectra = copy.languages.find((item) => item.id === "VECTRA");
  vectra.status = "production_qualified";
  assert.equal(validateMathRegistry(copy).valid, true);
  assert.equal(vectra.status, "production_qualified");
});

test("rejects dependency cycles", () => {
  const copy = structuredClone(fixture);
  copy.arithmetic_systems.find((item) => item.id === "AR-INT").dependencies.push("AR-BAL3");
  assert.equal(validateMathRegistry(copy).valid, false);
});

test("registers RESONA and proposed complex/spectral engines without overstating maturity", () => {
  const resona = fixture.languages.find((item) => item.id === "RESONA");
  const complex = fixture.arithmetic_systems.find((item) => item.id === "AR-CPLX");
  const spectral = fixture.arithmetic_systems.find((item) => item.id === "AR-SPEC");
  assert.ok(resona);
  assert.equal(resona.status, "proposed");
  assert.deepEqual(resona.depends_on, ["AR-CPLX", "AR-SPEC", "AR-VEC", "AR-CHECK"]);
  assert.equal(complex.status, "proposed");
  assert.equal(spectral.status, "proposed");
});
