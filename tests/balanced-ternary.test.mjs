import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  addBalancedTernary,
  balancedTernaryRange,
  decodeFixedWidth,
  divideBalancedTernary,
  encodeFixedWidth,
  formatBalancedTernary,
  multiplyBalancedTernary,
  negateBalancedTernary,
  parseBalancedTernary,
  subtractBalancedTernary
} from "../src/arithmetic/balanced-ternary.mjs";

const vectors = JSON.parse(readFileSync(new URL("../examples/balanced-ternary/reference-vectors-1.0.0.json", import.meta.url), "utf8"));

test("reference conversion vectors round-trip exactly", () => {
  for (const vector of vectors.conversions) {
    const value = BigInt(vector.decimal);
    assert.equal(parseBalancedTernary(vector.balanced), value);
    assert.equal(formatBalancedTernary(value), vector.balanced);
  }
});

test("conversion round-trips every integer from -500 through 500", () => {
  for (let value = -500n; value <= 500n; value += 1n) {
    assert.equal(parseBalancedTernary(formatBalancedTernary(value)), value);
  }
});

test("negation is digit-symmetric and exact", () => {
  for (let value = -500n; value <= 500n; value += 1n) {
    const encoded = formatBalancedTernary(value);
    assert.equal(parseBalancedTernary(negateBalancedTernary(encoded)), -value);
  }
});

test("addition, subtraction and multiplication match exact BigInt arithmetic", () => {
  for (let left = -40n; left <= 40n; left += 1n) {
    for (let right = -40n; right <= 40n; right += 1n) {
      const a = formatBalancedTernary(left);
      const b = formatBalancedTernary(right);
      assert.equal(parseBalancedTernary(addBalancedTernary(a, b)), left + right);
      assert.equal(parseBalancedTernary(subtractBalancedTernary(a, b)), left - right);
      assert.equal(parseBalancedTernary(multiplyBalancedTernary(a, b)), left * right);
    }
  }
});

test("signed division follows truncation toward zero", () => {
  for (let dividend = -40n; dividend <= 40n; dividend += 1n) {
    for (let divisor = -12n; divisor <= 12n; divisor += 1n) {
      if (divisor === 0n) continue;
      const result = divideBalancedTernary(formatBalancedTernary(dividend), formatBalancedTernary(divisor));
      const quotient = dividend / divisor;
      const remainder = dividend - divisor * quotient;
      assert.equal(parseBalancedTernary(result.quotient), quotient);
      assert.equal(parseBalancedTernary(result.remainder), remainder);
      assert.equal(dividend, divisor * parseBalancedTernary(result.quotient) + parseBalancedTernary(result.remainder));
      assert.ok((parseBalancedTernary(result.remainder) < 0n ? -parseBalancedTernary(result.remainder) : parseBalancedTernary(result.remainder)) < (divisor < 0n ? -divisor : divisor));
      assert.ok(remainder === 0n || (remainder < 0n) === (dividend < 0n));
    }
  }
});

test("division rejects zero divisor with a stable error code", () => {
  assert.throws(() => divideBalancedTernary("1", "0"), (error) => error.code === "DIVISION_BY_ZERO");
});

test("fixed-width ranges, padding and boundaries are exact", () => {
  for (const vector of vectors.fixed_width) {
    const range = balancedTernaryRange(vector.width);
    assert.equal(range.minimum, BigInt(vector.minimum));
    assert.equal(range.maximum, BigInt(vector.maximum));
    for (let value = range.minimum; value <= range.maximum; value += 1n) {
      const encoded = encodeFixedWidth(value, vector.width);
      assert.equal(encoded.length, vector.width);
      assert.equal(decodeFixedWidth(encoded, vector.width), value);
    }
    assert.throws(() => encodeFixedWidth(range.minimum - 1n, vector.width), (error) => error.code === "OUT_OF_RANGE");
    assert.throws(() => encodeFixedWidth(range.maximum + 1n, vector.width), (error) => error.code === "OUT_OF_RANGE");
  }
});

test("published arithmetic vectors match their exact values", () => {
  for (const vector of vectors.addition) assert.equal(addBalancedTernary(vector.left, vector.right), vector.result);
  for (const vector of vectors.subtraction) assert.equal(subtractBalancedTernary(vector.left, vector.right), vector.result);
  for (const vector of vectors.multiplication) {
    const product = multiplyBalancedTernary(vector.left, vector.right);
    assert.equal(product, vector.result);
  }
  for (const vector of vectors.division) {
    assert.deepEqual(divideBalancedTernary(vector.dividend, vector.divisor), {
      quotient: vector.quotient,
      remainder: vector.remainder
    });
  }
});

test("invalid numerals and invalid widths are rejected", () => {
  for (const invalid of ["", "2", "-1", "t", "1 0", "01x"]) {
    assert.throws(() => parseBalancedTernary(invalid));
  }
  assert.throws(() => balancedTernaryRange(0));
  assert.throws(() => balancedTernaryRange(4097));
});
