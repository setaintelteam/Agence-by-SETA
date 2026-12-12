const MAX_INPUT_DIGITS = 1000;
const MAX_RESULT_DIGITS = 2000;
const INTEGER = /^(?:0|-?[1-9][0-9]*)$/;

function fail(message, code = "INVALID_RATIONAL") {
  const error = new Error(message);
  error.code = code;
  throw error;
}

function parseInteger(value, label) {
  if (typeof value !== "string" || !INTEGER.test(value)) fail(`${label} must be a canonical base-10 integer string`);
  if (value.replace("-", "").length > MAX_INPUT_DIGITS) fail(`${label} exceeds ${MAX_INPUT_DIGITS} digits`, "RESOURCE_LIMIT");
  return BigInt(value);
}

function gcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

function resultInteger(value, label) {
  const text = value.toString();
  if (text.replace("-", "").length > MAX_RESULT_DIGITS) fail(`${label} exceeds ${MAX_RESULT_DIGITS} digits`, "RESOURCE_LIMIT");
  return text;
}

/** Return a reduced rational with a positive denominator and canonical integer strings. */
export function createRational(numerator, denominator = "1") {
  let n = parseInteger(numerator, "numerator");
  let d = parseInteger(denominator, "denominator");
  if (d === 0n) fail("denominator must not be zero", "DIVISION_BY_ZERO");
  if (d < 0n) { n = -n; d = -d; }
  const divisor = gcd(n, d);
  n /= divisor;
  d /= divisor;
  return Object.freeze({
    numerator: resultInteger(n, "numerator"),
    denominator: resultInteger(d, "denominator")
  });
}

export function parseRational(value) {
  if (typeof value === "string") return createRational(value, "1");
  if (!value || typeof value !== "object" || Array.isArray(value)
    || typeof value.numerator !== "string" || typeof value.denominator !== "string"
    || Object.keys(value).some((key) => key !== "numerator" && key !== "denominator")) {
    fail("rational must be an integer string or { numerator, denominator }");
  }
  return createRational(value.numerator, value.denominator);
}

function parts(value) {
  const r = parseRational(value);
  return [BigInt(r.numerator), BigInt(r.denominator)];
}

export function rationalAdd(left, right) {
  const [a, b] = parts(left), [c, d] = parts(right);
  return createRational(resultInteger(a * d + c * b, "sum numerator"), resultInteger(b * d, "sum denominator"));
}

export function rationalSubtract(left, right) {
  const [a, b] = parts(left), [c, d] = parts(right);
  return createRational(resultInteger(a * d - c * b, "difference numerator"), resultInteger(b * d, "difference denominator"));
}

export function rationalMultiply(left, right) {
  const [a, b] = parts(left), [c, d] = parts(right);
  return createRational(resultInteger(a * c, "product numerator"), resultInteger(b * d, "product denominator"));
}

export function rationalDivide(left, right) {
  const [a, b] = parts(left), [c, d] = parts(right);
  if (c === 0n) fail("cannot divide by zero", "DIVISION_BY_ZERO");
  return createRational(resultInteger(a * d, "quotient numerator"), resultInteger(b * c, "quotient denominator"));
}

export function rationalCompare(left, right) {
  const [a, b] = parts(left), [c, d] = parts(right);
  const delta = a * d - c * b;
  return delta < 0n ? -1 : delta > 0n ? 1 : 0;
}

export function rationalToString(value) {
  const r = parseRational(value);
  return r.denominator === "1" ? r.numerator : `${r.numerator}/${r.denominator}`;
}

const UNIT = (dimension, numerator, denominator = "1") => Object.freeze({
  dimension, scale: createRational(numerator, denominator)
});

/** Deliberately small, versionable base-unit registry. Scales are exact rationals. */
export const UNIT_REGISTRY_VERSION = "1.0.0";
export const UNIT_REGISTRY = Object.freeze({
  m: UNIT("length", "1"),
  cm: UNIT("length", "1", "100"),
  mm: UNIT("length", "1", "1000"),
  km: UNIT("length", "1000"),
  s: UNIT("time", "1"),
  min: UNIT("time", "60"),
  h: UNIT("time", "3600"),
  kg: UNIT("mass", "1"),
  g: UNIT("mass", "1", "1000"),
  mg: UNIT("mass", "1", "1000000")
});

/** Convert an exact quantity without passing through IEEE-754 floating point. */
export function convertQuantity(quantity, targetUnit) {
  if (!quantity || typeof quantity !== "object" || Array.isArray(quantity)) fail("quantity must be an object");
  const sourceUnit = quantity.unit;
  const source = UNIT_REGISTRY[sourceUnit];
  const target = UNIT_REGISTRY[targetUnit];
  if (!source || !target) fail("unknown source or target unit", "UNKNOWN_UNIT");
  if (source.dimension !== target.dimension) fail("unit dimensions do not match", "DIMENSION_MISMATCH");
  const factor = rationalDivide(source.scale, target.scale);
  return Object.freeze({
    value: rationalMultiply(parseRational(quantity.value), factor),
    unit: targetUnit,
    dimension: source.dimension,
    registry_version: UNIT_REGISTRY_VERSION
  });
}
