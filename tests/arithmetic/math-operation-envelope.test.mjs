import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateMathOperationRequest } from "../../src/arithmetic/math-operation-envelope.mjs";

const fixture = JSON.parse(readFileSync(new URL("../../examples/math-operation-request/add-large-integer-synthetic-1.0.0.json", import.meta.url), "utf8"));

test("accepts a bounded exact-integer MIR request", () => {
  const result = validateMathOperationRequest(fixture);
  assert.equal(result.valid, true, result.errors.join("\n"));
});

test("rejects implicit exact-to-approximate conversion", () => {
  const copy = structuredClone(fixture);
  copy.numeric_domain = "floating_point";
  copy.result_type = "float64";
  copy.precision = { mode: "approximate", rounding: "half_even", overflow: "reject" };
  assert.equal(validateMathOperationRequest(copy).valid, false);
});

test("requires explicit exact conversion when operand domains differ", () => {
  const copy = structuredClone(fixture);
  copy.numeric_domain = "rational";
  copy.result_type = "rational";
  assert.equal(validateMathOperationRequest(copy).valid, false);
  copy.operands[0].conversion = { from_domain: "integer", to_domain: "rational", mode: "explicit_exact", reason: "Promote integer operand to exact rational domain." };
  copy.operands[1].conversion = { from_domain: "integer", to_domain: "rational", mode: "explicit_exact", reason: "Promote integer operand to exact rational domain." };
  assert.equal(validateMathOperationRequest(copy).valid, true);
});

test("requires capability declarations for effects and forbids them for pure operations", () => {
  const copy = structuredClone(fixture);
  copy.capabilities = ["storage.read"];
  assert.equal(validateMathOperationRequest(copy).valid, false);
  copy.effect = "read";
  assert.equal(validateMathOperationRequest(copy).valid, true);
});

test("requires a non-none verification level when verification is mandatory", () => {
  const copy = structuredClone(fixture);
  copy.verification.level = "none";
  assert.equal(validateMathOperationRequest(copy).valid, false);
});
