const MAX_SCALE = 18;
const MAX_DIGITS = 1000;
const ROUNDING = new Set(["toward_zero", "floor", "ceiling", "half_up", "half_even"]);

function pow10(scale) {
  if (!Number.isInteger(scale) || scale < 0 || scale > MAX_SCALE) {
    throw new RangeError(`DECIMA scale must be an integer from 0 to ${MAX_SCALE}`);
  }
  return 10n ** BigInt(scale);
}

function pow10Wide(scale) {
  if (!Number.isInteger(scale) || scale < 0 || scale > MAX_SCALE * 2) {
    throw new RangeError("DECIMA intermediate scale exceeds the bounded division budget");
  }
  return 10n ** BigInt(scale);
}

function assertDecimal(value) {
  if (!value || typeof value !== "object" || typeof value.coefficient !== "bigint" ||
      !Number.isInteger(value.scale)) {
    throw new TypeError("DECIMA value must be { coefficient: bigint, scale: integer 0..18 }");
  }
  if (value.scale < 0 || value.scale > MAX_SCALE) {
    throw new RangeError("DECIMA scale must be from 0 to 18");
  }
  if (value.coefficient.toString().replace("-", "").length > MAX_DIGITS) {
    throw new RangeError("DECIMA coefficient exceeds the input digit budget");
  }
}

export function decimal(coefficient, scale = 0) {
  const value = { coefficient, scale };
  assertDecimal(value);
  return Object.freeze(value);
}

export function parseDecimal(text) {
  if (typeof text !== "string" || text.length > MAX_DIGITS + MAX_SCALE + 2 ||
      !/^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?$/.test(text)) {
    throw new SyntaxError("DECIMA requires a plain canonical base-10 decimal string");
  }
  const negative = text.startsWith("-");
  const unsigned = negative ? text.slice(1) : text;
  const [whole, fraction = ""] = unsigned.split(".");
  if (fraction.length > MAX_SCALE) throw new RangeError("DECIMA input scale exceeds 18");
  const digits = whole + fraction;
  let coefficient = BigInt(digits);
  if (negative) coefficient = -coefficient;
  return decimal(coefficient, fraction.length);
}

export function formatDecimal(value) {
  assertDecimal(value);
  const negative = value.coefficient < 0n;
  const digits = (negative ? -value.coefficient : value.coefficient).toString().padStart(value.scale + 1, "0");
  const formatted = value.scale === 0
    ? digits
    : `${digits.slice(0, -value.scale)}.${digits.slice(-value.scale)}`;
  return negative && value.coefficient !== 0n ? `-${formatted}` : formatted;
}

export function normalizeDecimal(value) {
  assertDecimal(value);
  let { coefficient, scale } = value;
  while (scale > 0 && coefficient % 10n === 0n) {
    coefficient /= 10n;
    scale -= 1;
  }
  return decimal(coefficient, scale);
}

function align(left, right) {
  assertDecimal(left);
  assertDecimal(right);
  const scale = Math.max(left.scale, right.scale);
  return {
    left: left.coefficient * pow10(scale - left.scale),
    right: right.coefficient * pow10(scale - right.scale),
    scale,
  };
}

export function addDecimal(left, right) {
  const values = align(left, right);
  return decimal(values.left + values.right, values.scale);
}

export function subtractDecimal(left, right) {
  const values = align(left, right);
  return decimal(values.left - values.right, values.scale);
}

export function multiplyDecimal(left, right) {
  assertDecimal(left);
  assertDecimal(right);
  const scale = left.scale + right.scale;
  if (scale > MAX_SCALE) throw new RangeError("DECIMA multiplication scale exceeds 18; rescale explicitly");
  return decimal(left.coefficient * right.coefficient, scale);
}

function roundedQuotient(numerator, denominator, mode) {
  if (!ROUNDING.has(mode)) throw new TypeError(`Unsupported DECIMA rounding mode: ${String(mode)}`);
  if (denominator === 0n) throw new RangeError("DECIMA division by zero");
  let quotient = numerator / denominator;
  const remainder = numerator % denominator;
  if (remainder === 0n || mode === "toward_zero") return quotient;
  const negative = (numerator < 0n) !== (denominator < 0n);
  if (mode === "floor") return negative ? quotient - 1n : quotient;
  if (mode === "ceiling") return negative ? quotient : quotient + 1n;
  const twiceRemainder = (remainder < 0n ? -remainder : remainder) * 2n;
  const absDenominator = denominator < 0n ? -denominator : denominator;
  if (twiceRemainder < absDenominator) return quotient;
  if (twiceRemainder > absDenominator || mode === "half_up") return quotient + (negative ? -1n : 1n);
  return quotient % 2n === 0n ? quotient : quotient + (negative ? -1n : 1n);
}

export function divideDecimal(left, right, { scale, rounding = "half_even" } = {}) {
  assertDecimal(left);
  assertDecimal(right);
  if (!Number.isInteger(scale) || scale < 0 || scale > MAX_SCALE) {
    throw new RangeError("DECIMA division requires an explicit target scale from 0 to 18");
  }
  if (right.coefficient === 0n) throw new RangeError("DECIMA division by zero");
  const exponent = right.scale + scale - left.scale;
  const numerator = exponent >= 0 ? left.coefficient * pow10Wide(exponent) : left.coefficient;
  const denominator = exponent >= 0 ? right.coefficient : right.coefficient * pow10(-exponent);
  return decimal(roundedQuotient(numerator, denominator, rounding), scale);
}

export function compareDecimal(left, right) {
  const values = align(left, right);
  return values.left < values.right ? -1 : values.left > values.right ? 1 : 0;
}

export const DECIMA_LIMITS = Object.freeze({ maxScale: MAX_SCALE, maxDigits: MAX_DIGITS });
