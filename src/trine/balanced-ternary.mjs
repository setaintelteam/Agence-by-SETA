export const TAM_WORD_TRITS = 27;
export const TAM_MAX = (3n ** BigInt(TAM_WORD_TRITS) - 1n) / 2n;
export const TAM_MIN = -TAM_MAX;

const DIGIT_TO_VALUE = new Map([["-", -1n], ["0", 0n], ["+", 1n]]);
const VALUE_TO_DIGIT = new Map([[-1n, "-"], [0n, "0"], [1n, "+"]]);

function assertBigInt(value, name = "value") {
  if (typeof value !== "bigint") throw new TypeError(`${name} must be a BigInt`);
}

export function decodeBalancedTernary(encoded) {
  if (typeof encoded !== "string" || encoded.length === 0) {
    throw new TypeError("balanced-ternary value must be a non-empty string");
  }
  if (!/^[+0-]+$/.test(encoded)) throw new TypeError("balanced-ternary digits must be '-', '0', or '+'");
  if (encoded.length > 1 && encoded[0] === "0") {
    throw new RangeError("non-canonical balanced-ternary value has a leading zero");
  }
  let value = 0n;
  for (const digit of encoded) value = value * 3n + DIGIT_TO_VALUE.get(digit);
  return value;
}

export function encodeBalancedTernary(value) {
  assertBigInt(value);
  if (value === 0n) return "0";
  let current = value;
  let output = "";
  while (current !== 0n) {
    let remainder = current % 3n;
    current /= 3n;
    if (remainder === 2n) {
      remainder = -1n;
      current += 1n;
    } else if (remainder === -2n) {
      remainder = 1n;
      current -= 1n;
    }
    output = VALUE_TO_DIGIT.get(remainder) + output;
  }
  return output;
}

export function assertTamWord(value) {
  assertBigInt(value);
  if (value < TAM_MIN || value > TAM_MAX) {
    const error = new RangeError("TAM 27-trit signed word overflow");
    error.code = "TAM_WORD_OVERFLOW";
    throw error;
  }
  return value;
}

export function add(a, b) {
  assertBigInt(a, "left operand");
  assertBigInt(b, "right operand");
  return assertTamWord(a + b);
}

export function subtract(a, b) {
  assertBigInt(a, "left operand");
  assertBigInt(b, "right operand");
  return assertTamWord(a - b);
}

export function multiply(a, b) {
  assertBigInt(a, "left operand");
  assertBigInt(b, "right operand");
  return assertTamWord(a * b);
}

export function divide(a, b) {
  assertBigInt(a, "left operand");
  assertBigInt(b, "right operand");
  if (b === 0n) {
    const error = new RangeError("division by zero");
    error.code = "DIVISION_BY_ZERO";
    throw error;
  }
  // BigInt division truncates toward zero; this rule is part of the v1 contract.
  return assertTamWord(a / b);
}

export function negate(value) {
  assertBigInt(value);
  return assertTamWord(-value);
}

export function executeArithmetic({ operation, left, right }) {
  const leftValue = typeof left === "string" ? decodeBalancedTernary(left) : left;
  const rightValue = typeof right === "string" ? decodeBalancedTernary(right) : right;
  assertTamWord(leftValue);
  if (operation !== "NEG") assertTamWord(rightValue);

  const operations = {
    ADD: () => add(leftValue, rightValue),
    SUB: () => subtract(leftValue, rightValue),
    MUL: () => multiply(leftValue, rightValue),
    DIV: () => divide(leftValue, rightValue),
    NEG: () => negate(leftValue)
  };
  if (!Object.hasOwn(operations, operation)) {
    const error = new TypeError("unsupported arithmetic operation");
    error.code = "UNSUPPORTED_OPERATION";
    throw error;
  }
  const result = operations[operation]();
  return Object.freeze({
    operation,
    result_integer: result.toString(),
    result_balanced_ternary: encodeBalancedTernary(result),
    word_trits: TAM_WORD_TRITS,
    overflow_policy: "REJECT",
    division_rounding: operation === "DIV" ? "TRUNCATE_TOWARD_ZERO" : null
  });
}
