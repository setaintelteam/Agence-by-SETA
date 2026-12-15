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

test("requires explicit exact conversion for integer to balanced ternary", () => {
  const copy = structuredClone(fixture);
  copy.numeric_domain = "balanced_ternary";
  copy.result_type = "balanced_ternary";
  copy.operands = copy.operands.map((operand) => ({
    ...operand,
    conversion: { from_domain: "integer", to_domain: "balanced_ternary", mode: "explicit_approximation", reason: "Intentionally testing a forbidden approximate mode." },
  }));
  assert.equal(validateMathOperationRequest(copy).valid, false);
});

test("permits conditional rational-to-decimal conversion only with an explicit conversion declaration", () => {
  const copy = structuredClone(fixture);
  copy.numeric_domain = "decimal";
  copy.result_type = "decimal";
  copy.precision = { mode: "approximate", rounding: "half_even", overflow: "reject" };
  copy.operands = copy.operands.map((operand) => ({
    domain: "rational", value: "1/3",
    conversion: { from_domain: "rational", to_domain: "decimal", mode: "explicit_approximation", reason: "The rational has a repeating decimal expansion at finite scale." },
  }));
  assert.equal(validateMathOperationRequest(copy).valid, true);
});

test("rejects conversion pairs without a declared policy", () => {
  const copy = structuredClone(fixture);
  copy.numeric_domain = "tensor";
  copy.result_type = "tensor";
  copy.operands = copy.operands.map((operand) => ({
    domain: "integer", value: operand.value,
    conversion: { from_domain: "integer", to_domain: "tensor", mode: "explicit_exact", reason: "This conversion has no approved policy." },
  }));
  assert.equal(validateMathOperationRequest(copy).valid, false);
});

test("requires explicit approximation when converting exact values to floating point", () => {
  const copy = structuredClone(fixture);
  copy.numeric_domain = "floating_point";
  copy.result_type = "float64";
  copy.precision = { mode: "approximate", rounding: "half_even", overflow: "reject" };
  copy.operands = copy.operands.map((operand) => ({
    ...operand,
    conversion: { from_domain: "integer", to_domain: "floating_point", mode: "explicit_exact", reason: "This test deliberately claims an exact conversion." },
  }));
  assert.equal(validateMathOperationRequest(copy).valid, false);
});

test("rejects approximate operand conversion when result precision is declared exact", () => {
  const copy = structuredClone(fixture);
  copy.numeric_domain = "decimal";
  copy.result_type = "decimal";
  copy.operands = copy.operands.map(() => ({
    domain: "rational", value: "1/3",
    conversion: { from_domain: "rational", to_domain: "decimal", mode: "explicit_approximation", reason: "Repeating decimal expansion requires finite-scale approximation." },
  }));
  assert.equal(validateMathOperationRequest(copy).valid, false);
});
