const DIGIT_TO_VALUE = Object.freeze({ T: -1n, "0": 0n, "1": 1n });
const VALUE_TO_DIGIT = Object.freeze({ "-1": "T", "0": "0", "1": "1" });

function asBigInt(value, label = "value") {
  if (typeof value === "bigint") return value;
  if (typeof value === "number" && Number.isSafeInteger(value)) return BigInt(value);
  if (typeof value === "string" && /^-?(0|[1-9][0-9]*)$/.test(value)) return BigInt(value);
  throw new TypeError(`${label} must be a BigInt, safe integer, or canonical decimal integer string`);
}

function normalizedRemainder(value, divisor) {
  return ((value % divisor) + divisor) % divisor;
}

export function parseBalancedTernary(text) {
  if (typeof text !== "string" || !/^[T01]+$/.test(text)) {
    throw new TypeError("Balanced-ternary numeral must contain only T, 0 and 1");
  }
  let value = 0n;
  for (const digit of text) value = value * 3n + DIGIT_TO_VALUE[digit];
  return value;
}

export function formatBalancedTernary(input) {
  let value = asBigInt(input);
  if (value === 0n) return "0";
  const digits = [];
  while (value !== 0n) {
    const remainder = normalizedRemainder(value, 3n);
    let digit;
    if (remainder === 0n) {
      digit = 0n;
    } else if (remainder === 1n) {
      digit = 1n;
    } else {
      digit = -1n;
    }
    const quotient = (value - digit) / 3n;
    digits.push(VALUE_TO_DIGIT[digit.toString()]);
    value = quotient;
  }
  return digits.reverse().join("");
}

export function negateBalancedTernary(input) {
  const value = parseBalancedTernary(input);
  return formatBalancedTernary(-value);
}

export function addBalancedTernary(left, right) {
  return formatBalancedTernary(parseBalancedTernary(left) + parseBalancedTernary(right));
}

export function subtractBalancedTernary(left, right) {
  return formatBalancedTernary(parseBalancedTernary(left) - parseBalancedTernary(right));
}

export function multiplyBalancedTernary(left, right) {
  return formatBalancedTernary(parseBalancedTernary(left) * parseBalancedTernary(right));
}

export function divideBalancedTernary(dividend, divisor) {
  const a = parseBalancedTernary(dividend);
  const b = parseBalancedTernary(divisor);
  if (b === 0n) {
    const error = new RangeError("Division by zero");
    error.code = "DIVISION_BY_ZERO";
    throw error;
  }
  const quotient = a / b; // BigInt division truncates toward zero.
  const remainder = a - b * quotient;
  return {
    quotient: formatBalancedTernary(quotient),
    remainder: formatBalancedTernary(remainder)
  };
}

export function balancedTernaryRange(width) {
  if (!Number.isSafeInteger(width) || width < 1 || width > 4096) {
    throw new RangeError("Width must be an integer from 1 through 4096 trits");
  }
  const maximum = (3n ** BigInt(width) - 1n) / 2n;
  return { minimum: -maximum, maximum };
}

export function encodeFixedWidth(input, width) {
  const value = asBigInt(input);
  const { minimum, maximum } = balancedTernaryRange(width);
  if (value < minimum || value > maximum) {
    const error = new RangeError(`Value is outside the signed range for ${width} trits`);
    error.code = "OUT_OF_RANGE";
    throw error;
  }
  return formatBalancedTernary(value).padStart(width, "0");
}

export function decodeFixedWidth(text, width) {
  balancedTernaryRange(width);
  if (typeof text !== "string" || text.length !== width || !/^[T01]+$/.test(text)) {
    throw new TypeError("Fixed-width numeral must contain exactly width valid trits");
  }
  return parseBalancedTernary(text);
}
