import test from "node:test";
import assert from "node:assert/strict";
import {
  decimal, parseDecimal, formatDecimal, normalizeDecimal,
  addDecimal, subtractDecimal, multiplyDecimal, divideDecimal,
  compareDecimal, DECIMA_LIMITS,
} from "../../src/arithmetic/decima.mjs";

test("parses and formats exact decimal coefficients without binary floating point", () => {
  assert.deepEqual(parseDecimal("123.4500"), { coefficient: 1234500n, scale: 4 });
  assert.equal(formatDecimal(parseDecimal("-0.000001")), "-0.000001");
  assert.equal(formatDecimal(parseDecimal("-0")), "0");
  assert.equal(formatDecimal(parseDecimal("900719925474099312345.67")), "900719925474099312345.67");
});

test("rejects exponent notation, leading zeroes and excess scale", () => {
  assert.throws(() => parseDecimal("01.2"), SyntaxError);
  assert.throws(() => parseDecimal("1e6"), SyntaxError);
  assert.throws(() => parseDecimal("1.1234567890123456789"), RangeError);
});

test("normalization is explicit and preserves the represented value", () => {
  assert.deepEqual(normalizeDecimal(parseDecimal("12.3400")), decimal(1234n, 2));
  assert.equal(formatDecimal(normalizeDecimal(parseDecimal("12.3400"))), "12.34");
});

test("addition and subtraction align scales exactly", () => {
  assert.equal(formatDecimal(addDecimal(parseDecimal("12.34"), parseDecimal("0.006"))), "12.346");
  assert.equal(formatDecimal(subtractDecimal(parseDecimal("1.00"), parseDecimal("2.5"))), "-1.50");
});

test("multiplication is exact and refuses implicit scale loss", () => {
  assert.equal(formatDecimal(multiplyDecimal(parseDecimal("1.25"), parseDecimal("2.4"))), "3.000");
  assert.throws(() => multiplyDecimal(decimal(1n, 10), decimal(1n, 9)), RangeError);
});

test("division requires explicit scale and supports half-even and half-up", () => {
  assert.equal(formatDecimal(divideDecimal(parseDecimal("1"), parseDecimal("8"), { scale: 2, rounding: "half_even" })), "0.12");
  assert.equal(formatDecimal(divideDecimal(parseDecimal("1"), parseDecimal("8"), { scale: 2, rounding: "half_up" })), "0.13");
  assert.equal(formatDecimal(divideDecimal(parseDecimal("1"), parseDecimal("6"), { scale: 3 })), "0.167");
});

test("division rounding handles negative values and directed modes", () => {
  assert.equal(formatDecimal(divideDecimal(parseDecimal("-1"), parseDecimal("8"), { scale: 2, rounding: "floor" })), "-0.13");
  assert.equal(formatDecimal(divideDecimal(parseDecimal("-1"), parseDecimal("8"), { scale: 2, rounding: "ceiling" })), "-0.12");
  assert.equal(formatDecimal(divideDecimal(parseDecimal("-1"), parseDecimal("8"), { scale: 2, rounding: "toward_zero" })), "-0.12");
});

test("division and rounding reject invalid parameters", () => {
  assert.throws(() => divideDecimal(parseDecimal("1"), parseDecimal("0"), { scale: 2 }), /division by zero/);
  assert.throws(() => divideDecimal(parseDecimal("1"), parseDecimal("3")), RangeError);
  assert.throws(() => divideDecimal(parseDecimal("1"), parseDecimal("3"), { scale: 2, rounding: "random" }), /rounding mode/);
});

test("comparison is exact across different scales", () => {
  assert.equal(compareDecimal(parseDecimal("1.20"), parseDecimal("1.2")), 0);
  assert.equal(compareDecimal(parseDecimal("-1.201"), parseDecimal("-1.20")), -1);
  assert.equal(compareDecimal(parseDecimal("100000000000000000000"), parseDecimal("99999999999999999999")), 1);
});

test("scale and coefficient limits are explicit", () => {
  assert.equal(DECIMA_LIMITS.maxScale, 18);
  assert.throws(() => decimal(1n, 19), RangeError);
});
