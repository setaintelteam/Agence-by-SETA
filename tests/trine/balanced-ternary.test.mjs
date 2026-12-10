import test from "node:test";
import assert from "node:assert/strict";
import {
  TAM_MAX, TAM_MIN, add, decodeBalancedTernary, divide, encodeBalancedTernary,
  executeArithmetic, multiply, negate, subtract
} from "../../src/trine/balanced-ternary.mjs";

test("balanced ternary encodes and decodes signed values canonically", () => {
  for (let value = -1000n; value <= 1000n; value += 1n) {
    assert.equal(decodeBalancedTernary(encodeBalancedTernary(value)), value);
  }
  assert.equal(encodeBalancedTernary(0n), "0");
  assert.equal(encodeBalancedTernary(1n), "+");
  assert.equal(encodeBalancedTernary(-1n), "-");
  assert.equal(encodeBalancedTernary(2n), "+-");
  assert.equal(encodeBalancedTernary(-2n), "-+");
});

test("decoder rejects invalid digits and non-canonical leading zero", () => {
  assert.throws(() => decodeBalancedTernary(""), /non-empty/);
  assert.throws(() => decodeBalancedTernary("+-x"), /digits/);
  assert.throws(() => decodeBalancedTernary("0+"), /leading zero/);
});

test("TAM bounds are the signed 27-trit balanced range", () => {
  assert.equal(encodeBalancedTernary(TAM_MAX).length, 27);
  assert.equal(encodeBalancedTernary(TAM_MIN).length, 27);
  assert.equal(add(TAM_MAX, 0n), TAM_MAX);
  assert.equal(add(TAM_MIN, 0n), TAM_MIN);
  assert.throws(() => add(TAM_MAX, 1n), error => error.code === "TAM_WORD_OVERFLOW");
  assert.throws(() => subtract(TAM_MIN, 1n), error => error.code === "TAM_WORD_OVERFLOW");
});

test("arithmetic primitives add, subtract, multiply, divide and negate", () => {
  assert.equal(add(7n, -3n), 4n);
  assert.equal(subtract(7n, 10n), -3n);
  assert.equal(multiply(-7n, 6n), -42n);
  assert.equal(divide(7n, 2n), 3n);
  assert.equal(divide(-7n, 2n), -3n);
  assert.equal(negate(-9n), 9n);
});

test("division by zero is explicit and overflow is rejected", () => {
  assert.throws(() => divide(1n, 0n), error => error.code === "DIVISION_BY_ZERO");
  assert.throws(() => multiply(TAM_MAX, 2n), error => error.code === "TAM_WORD_OVERFLOW");
});

test("operation interface accepts balanced-ternary operands and returns both forms", () => {
  const result = executeArithmetic({ operation: "ADD", left: "+-", right: "-+" });
  assert.equal(result.result_integer, "0");
  assert.equal(result.result_balanced_ternary, "0");
  assert.equal(result.overflow_policy, "REJECT");
});

test("operation interface rejects unknown operations", () => {
  assert.throws(() => executeArithmetic({ operation: "POW", left: "0", right: "0" }),
    error => error.code === "UNSUPPORTED_OPERATION");
});
