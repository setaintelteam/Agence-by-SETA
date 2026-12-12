import test from "node:test";
import assert from "node:assert/strict";
import {
  createRational, parseRational, rationalAdd, rationalSubtract, rationalMultiply,
  rationalDivide, rationalCompare, rationalToString, convertQuantity, UNIT_REGISTRY_VERSION
} from "../src/books/rational-arithmetic.mjs";

test("canonicalizes and reduces rationals", () => {
  assert.deepEqual(createRational("6", "8"), { numerator: "3", denominator: "4" });
  assert.deepEqual(createRational("2", "-4"), { numerator: "-1", denominator: "2" });
  assert.deepEqual(createRational("0", "99"), { numerator: "0", denominator: "1" });
  assert.equal(rationalToString("7"), "7");
  assert.equal(rationalToString("10/20"), "1/2");
  assert.equal(rationalToString({ numerator: "3", denominator: "4" }), "3/4");
});

test("rejects noncanonical integers and zero denominators", () => {
  for (const value of ["01", "-0", "+1", "1.0", "1e3", " 2"]) {
    assert.throws(() => createRational(value), /canonical/);
  }
  assert.throws(() => createRational("1", "0"), { code: "DIVISION_BY_ZERO" });
  assert.throws(() => parseRational({ numerator: "1", denominator: "2", extra: true }));
});

test("adds, subtracts, multiplies and divides exactly", () => {
  assert.deepEqual(rationalAdd("1/2", "1/3"), { numerator: "5", denominator: "6" });
  assert.deepEqual(rationalSubtract("1/2", "3/4"), { numerator: "-1", denominator: "4" });
  assert.deepEqual(rationalMultiply("7/9", "27/14"), { numerator: "3", denominator: "2" });
  assert.deepEqual(rationalDivide("1/3", "2/5"), { numerator: "5", denominator: "6" });
  assert.throws(() => rationalDivide("1", "0"), { code: "DIVISION_BY_ZERO" });
});

test("compares signed rational values without floating point", () => {
  assert.equal(rationalCompare("-2/3", "-1/2"), -1);
  assert.equal(rationalCompare("1000000000000000000000001/3", "1000000000000000000000001/3"), 0);
  assert.equal(rationalCompare("7/8", "3/4"), 1);
});

test("supports large exact values and rejects oversized inputs", () => {
  const huge = "9".repeat(1000);
  assert.equal(rationalAdd(huge, "1").numerator.length, 1001);
  assert.equal(rationalMultiply(huge, huge).numerator.length, 2000);
  assert.throws(() => createRational("9".repeat(1001)), { code: "RESOURCE_LIMIT" });
});

test("converts compatible units using exact scale factors", () => {
  assert.deepEqual(convertQuantity({ value: "125", unit: "cm" }, "m").value,
    { numerator: "5", denominator: "4" });
  assert.deepEqual(convertQuantity({ value: "1/3", unit: "h" }, "min").value,
    { numerator: "20", denominator: "1" });
  assert.deepEqual(convertQuantity({ value: "2500", unit: "mg" }, "g").value,
    { numerator: "5", denominator: "2" });
  assert.equal(convertQuantity({ value: "1", unit: "km" }, "m").registry_version, UNIT_REGISTRY_VERSION);
});

test("rejects unknown and dimensionally incompatible units", () => {
  assert.throws(() => convertQuantity({ value: "1", unit: "parsec" }, "m"), { code: "UNKNOWN_UNIT" });
  assert.throws(() => convertQuantity({ value: "1", unit: "m" }, "s"), { code: "DIMENSION_MISMATCH" });
});

test("does not mutate quantity inputs", () => {
  const quantity = Object.freeze({ value: Object.freeze({ numerator: "2", denominator: "3" }), unit: "m" });
  const before = JSON.stringify(quantity);
  convertQuantity(quantity, "cm");
  assert.equal(JSON.stringify(quantity), before);
});
