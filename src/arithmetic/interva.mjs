import {
  addDecimal, subtractDecimal, multiplyDecimal, divideDecimal, compareDecimal, decimal,
} from "./decima.mjs";

const ZERO = decimal(0n, 0);

function assertDecimal(value) {
  if (!value || typeof value !== "object" || typeof value.coefficient !== "bigint" ||
      !Number.isInteger(value.scale) || value.scale < 0 || value.scale > 18) {
    throw new TypeError("INTERVA endpoints must be DECIMA values");
  }
}

export function interval(lower, upper) {
  assertDecimal(lower);
  assertDecimal(upper);
  if (compareDecimal(lower, upper) > 0) throw new RangeError("INTERVA lower bound must not exceed upper bound");
  return Object.freeze({ lower, upper });
}

export function containsZero(value) {
  return compareDecimal(value.lower, ZERO) <= 0 && compareDecimal(value.upper, ZERO) >= 0;
}

export function containsValue(value, candidate) {
  assertDecimal(candidate);
  return compareDecimal(value.lower, candidate) <= 0 && compareDecimal(candidate, value.upper) <= 0;
}

export function addInterval(left, right) {
  return interval(
    addDecimal(left.lower, right.lower),
    addDecimal(left.upper, right.upper),
  );
}

export function subtractInterval(left, right) {
  return interval(
    subtractDecimal(left.lower, right.upper),
    subtractDecimal(left.upper, right.lower),
  );
}

function extrema(values) {
  let minimum = values[0];
  let maximum = values[0];
  for (const value of values.slice(1)) {
    if (compareDecimal(value, minimum) < 0) minimum = value;
    if (compareDecimal(value, maximum) > 0) maximum = value;
  }
  return { minimum, maximum };
}

export function multiplyInterval(left, right) {
  const products = [
    multiplyDecimal(left.lower, right.lower),
    multiplyDecimal(left.lower, right.upper),
    multiplyDecimal(left.upper, right.lower),
    multiplyDecimal(left.upper, right.upper),
  ];
  const { minimum, maximum } = extrema(products);
  return interval(minimum, maximum);
}

// Outward rounding guarantees the returned decimal interval encloses the
// exact quotient, subject to the DECIMA endpoint and scale contract.
export function divideInterval(left, right, { scale } = {}) {
  if (containsZero(right)) throw new RangeError("INTERVA divisor interval contains zero");
  if (!Number.isInteger(scale) || scale < 0 || scale > 18) {
    throw new RangeError("INTERVA division requires an explicit output scale from 0 to 18");
  }
  const numerators = [left.lower, left.upper];
  const denominators = [right.lower, right.upper];
  const lowerCandidates = [];
  const upperCandidates = [];
  for (const numerator of numerators) {
    for (const denominator of denominators) {
      lowerCandidates.push(divideDecimal(numerator, denominator, { scale, rounding: "floor" }));
      upperCandidates.push(divideDecimal(numerator, denominator, { scale, rounding: "ceiling" }));
    }
  }
  const lower = extrema(lowerCandidates).minimum;
  const upper = extrema(upperCandidates).maximum;
  return interval(lower, upper);
}

export function intersectIntervals(left, right) {
  const lower = compareDecimal(left.lower, right.lower) >= 0 ? left.lower : right.lower;
  const upper = compareDecimal(left.upper, right.upper) <= 0 ? left.upper : right.upper;
  return compareDecimal(lower, upper) > 0 ? null : interval(lower, upper);
}

export function widthInterval(value) {
  return subtractDecimal(value.upper, value.lower);
}
