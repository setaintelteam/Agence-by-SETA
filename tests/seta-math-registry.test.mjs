import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateMathRegistry } from "../scripts/validate-seta-math-registry.mjs";

const fixture = JSON.parse(readFileSync(new URL("../examples/seta-mathematical-language-registry/1.0.0.json", import.meta.url), "utf8"));

test("accepts the versioned SETA language and arithmetic registry", () => {
  const result = validateMathRegistry(fixture);
  assert.equal(result.valid, true, result.errors.join("\n"));
  assert.equal(fixture.languages.length, 14);
  assert.equal(fixture.arithmetic_systems.length, 17);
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
  assert.equal(validateMathRegistry(copy).valid, false);
  assert.equal(validateMathRegistry(copy).errors.some((error) => error.includes("maturity status requires evidence")), true);
  assert.equal(vectra.status, "production_qualified");
});


test("rejects dependency cycles", () => {
  const copy = structuredClone(fixture);
  copy.arithmetic_systems.find((item) => item.id === "AR-INT").dependencies.push("AR-BAL3");
  assert.equal(validateMathRegistry(copy).valid, false);
});

test("records DECIMA and INTERVA engine maturity with evidence", () => {
  const decima = fixture.arithmetic_systems.find((item) => item.id === "AR-DEC");
  const interva = fixture.arithmetic_systems.find((item) => item.id === "AR-INTV");
  assert.equal(decima.status, "tested");
  assert.equal(decima.evidence.length > 0, true);
  assert.equal(interva.status, "tested");
  assert.equal(interva.dependencies.includes("AR-DEC"), true);
  assert.equal(interva.evidence.length > 0, true);
});

test("records VECTRA linear algebra as tested with hosted evidence", () => {
  const vectra = fixture.arithmetic_systems.find((item) => item.id === "AR-VEC");
  assert.equal(vectra.status, "tested");
  assert.equal(vectra.dependencies.includes("AR-DEC"), true);
  assert.equal(vectra.evidence.length > 0, true);
});

test("records MODULA as an implemented modular arithmetic reference", () => {
  const modula = fixture.arithmetic_systems.find((item) => item.id === "AR-MOD");
  assert.equal(modula.status, "implemented_unverified");
  assert.equal(modula.dependencies.includes("AR-INT"), true);
  assert.equal(modula.evidence.length > 0, true);
});
