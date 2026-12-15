// Experimental decimal fixed-point reference for the proposed TRINE fix<18,9>.
// Proposed semantics only: 18 total decimal digits, 9 fractional digits,
// signed-integer coefficient, checked overflow and round-half-to-even arithmetic.

export const FIX_SCALE = 1_000_000_000n;
export const FIX_MAX_COEFFICIENT = 999_999_999_999_999_999n;
export const FIX_MIN_COEFFICIENT = -FIX_MAX_COEFFICIENT;

function checked(coefficient) {
  if (typeof coefficient !== "bigint") throw new TypeError("fixed-point coefficient must be bigint");
  if (coefficient < FIX_MIN_COEFFICIENT || coefficient > FIX_MAX_COEFFICIENT) {
    throw new RangeError("fix<18,9> overflow");
  }
  return coefficient;
}

export function parseFix18_9(text) {
  if (typeof text !== "string") throw new TypeError("fixed-point input must be decimal text");
  const match = /^(-?)(0|[1-9][0-9]*)(?:\.([0-9]{1,9}))?$/.exec(text);
  if (!match) throw new SyntaxError("invalid fix<18,9> decimal literal");
  const fraction = (match[3] ?? "").padEnd(9, "0");
  const magnitude = BigInt(match[2]) * FIX_SCALE + BigInt(fraction || "0");
  return checked(match[1] === "-" ? -magnitude : magnitude);
}

export function formatFix18_9(coefficient) {
  const value = checked(coefficient);
  const negative = value < 0n;
  const magnitude = negative ? -value : value;
  const whole = magnitude / FIX_SCALE;
  const fraction = String(magnitude % FIX_SCALE).padStart(9, "0");
  return `${negative ? "-" : ""}${whole}.${fraction}`;
}

function roundHalfEven(numerator, denominator) {
  if (denominator === 0n) throw new RangeError("fix<18,9> division by zero");
  const negative = (numerator < 0n) !== (denominator < 0n);
  const n = numerator < 0n ? -numerator : numerator;
  const d = denominator < 0n ? -denominator : denominator;
  let quotient = n / d;
  const remainder = n % d;
  const twice = remainder * 2n;
  if (twice > d || (twice === d && quotient % 2n === 1n)) quotient += 1n;
  return negative ? -quotient : quotient;
}

export function addFix18_9(left, right) {
  return checked(checked(left) + checked(right));
}

export function subtractFix18_9(left, right) {
  return checked(checked(left) - checked(right));
}

export function multiplyFix18_9(left, right) {
  return checked(roundHalfEven(checked(left) * checked(right), FIX_SCALE));
}

export function divideFix18_9(left, right) {
  return checked(roundHalfEven(checked(left) * FIX_SCALE, checked(right)));
}

export function compareFix18_9(left, right) {
  const a = checked(left);
  const b = checked(right);
  return a < b ? -1 : a > b ? 1 : 0;
}
