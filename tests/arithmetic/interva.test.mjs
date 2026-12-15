import test from "node:test";
import assert from "node:assert/strict";
import { parseDecimal, formatDecimal } from "../../src/arithmetic/decima.mjs";
import {
  interval, containsZero, containsValue, addInterval, subtractInterval,
  multiplyInterval, divideInterval, intersectIntervals, widthInterval,
} from "../../src/arithmetic/interva.mjs";

const d = parseDecimal;
const f = (value) => formatDecimal(value);

test("INTERVA validates ordered decimal endpoints", () => {
  assert.deepEqual(interval(d("-1"), d("2")), { lower: d("-1"), upper: d("2") });
  assert.throws(() => interval(d("2"), d("1")), /lower bound/);
});

test("INTERVA addition and subtraction preserve enclosing bounds", () => {
  const sum = addInterval(interval(d("-1"), d("2")), interval(d("3"), d("4")));
  assert.deepEqual([f(sum.lower), f(sum.upper)], ["2", "6"]);
  const difference = subtractInterval(interval(d("1"), d("3")), interval(d("2"), d("5")));
  assert.deepEqual([f(difference.lower), f(difference.upper)], ["-4", "1"]);
});

test("INTERVA multiplication checks all four endpoint products", () => {
  const product = multiplyInterval(interval(d("-2"), d("3")), interval(d("-4"), d("5")));
  assert.deepEqual([f(product.lower), f(product.upper)], ["-12", "15"]);
});

test("INTERVA division rounds outward and encloses exact quotient", () => {
  const quotient = divideInterval(interval(d("1"), d("2")), interval(d("3"), d("4")), { scale: 3 });
  assert.deepEqual([f(quotient.lower), f(quotient.upper)], ["0.250", "0.667"]);
});

test("INTERVA division handles negative denominator intervals", () => {
  const quotient = divideInterval(interval(d("1"), d("2")), interval(d("-4"), d("-2")), { scale: 2 });
  assert.deepEqual([f(quotient.lower), f(quotient.upper)], ["-1.00", "-0.25"]);
});

test("INTERVA division rejects intervals containing zero", () => {
  assert.equal(containsZero(interval(d("-1"), d("0"))), true);
  assert.equal(containsZero(interval(d("0.01"), d("2"))), false);
  assert.throws(() => divideInterval(interval(d("1"), d("2")), interval(d("-1"), d("1")), { scale: 3 }), /contains zero/);
});

test("INTERVA directed rounding expands repeating quotients rather than truncating", () => {
  const quotient = divideInterval(interval(d("1"), d("1")), interval(d("3"), d("3")), { scale: 2 });
  assert.deepEqual([f(quotient.lower), f(quotient.upper)], ["0.33", "0.34"]);
});

test("INTERVA containment, intersection and width are deterministic", () => {
  const a = interval(d("1"), d("5"));
  assert.equal(containsValue(a, d("3")), true);
  assert.equal(containsValue(a, d("6")), false);
  const overlap = intersectIntervals(a, interval(d("4"), d("8")));
  assert.deepEqual([f(overlap.lower), f(overlap.upper)], ["4", "5"]);
  assert.equal(intersectIntervals(a, interval(d("6"), d("8"))), null);
  assert.equal(f(widthInterval(a)), "4");
});
