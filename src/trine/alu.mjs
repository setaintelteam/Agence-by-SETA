import { decodeBalancedTernary, TAM_WORD_TRITS } from "./balanced-ternary.mjs";

const VALUE = new Map([["-", -1], ["0", 0], ["+", 1]]);
const DIGIT = new Map([[-1, "-"], [0, "0"], [1, "+"]]);

function fail(message, code) {
  const error = new RangeError(message);
  error.code = code;
  throw error;
}

export function fullAdderTrit(a, b, carryIn = 0) {
  for (const [name, value] of [["a", a], ["b", b], ["carryIn", carryIn]]) {
    if (!Number.isInteger(value) || value < -1 || value > 1) {
      throw new TypeError(`${name} must be a trit value (-1, 0, or +1)`);
    }
  }
  const total = a + b + carryIn;
  const sum = ((total + 1) % 3 + 3) % 3 - 1;
  const carryOut = (total - sum) / 3;
  return Object.freeze({ sum, carryOut, sumDigit: DIGIT.get(sum) });
}

export function fullAdderTable() {
  const rows = [];
  for (let a = -1; a <= 1; a += 1) {
    for (let b = -1; b <= 1; b += 1) {
      for (let carryIn = -1; carryIn <= 1; carryIn += 1) {
        rows.push(Object.freeze({ a, b, carryIn, ...fullAdderTrit(a, b, carryIn) }));
      }
    }
  }
  return Object.freeze(rows);
}

function decodeWord(word, name, width) {
  if (typeof word !== "string" || word.length === 0 || !/^[+0-]+$/.test(word)) {
    throw new TypeError(`${name} must be a non-empty balanced-ternary string`);
  }
  if (word.length > 1 && word[0] === "0") {
    throw new RangeError(`${name} must be canonical (no leading zero)`);
  }
  if (word.length > width) fail(`${name} exceeds the ${width}-trit width`, "TRIT_WIDTH_OVERFLOW");
  return word.split("").map(digit => VALUE.get(digit)).reverse();
}

export function addTritWords(left, right, { width = TAM_WORD_TRITS } = {}) {
  if (!Number.isInteger(width) || width < 1) throw new TypeError("width must be a positive integer");
  const leftDigits = decodeWord(left, "left operand", width);
  const rightDigits = decodeWord(right, "right operand", width);
  const leftValue = decodeWordValue(left);
  const rightValue = decodeWordValue(right);
  const reference = leftValue + rightValue;
  const maximum = (3n ** BigInt(width) - 1n) / 2n;
  if (reference < -maximum || reference > maximum) {
    fail("signed balanced-ternary word overflow", "TAM_WORD_OVERFLOW");
  }

  let carry = 0;
  const output = [];
  for (let index = 0; index < width; index += 1) {
    const result = fullAdderTrit(leftDigits[index] ?? 0, rightDigits[index] ?? 0, carry);
    output.push(result.sumDigit);
    carry = result.carryOut;
  }

  const canonical = output.reverse().join("").replace(/^0+(?=.)/, "");
  if (decodeBalancedTernary(canonical) !== reference) {
    throw new Error("trit adder/reference mismatch");
  }
  return Object.freeze({
    result: canonical,
    carry_out: carry,
    signed_overflow: false,
    width_trits: width
  });
}

function decodeWordValue(word) {
  let value = 0n;
  for (const digit of word) value = value * 3n + BigInt(VALUE.get(digit));
  return value;
}

export function negateTritWord(word, { width = TAM_WORD_TRITS } = {}) {
  const digits = decodeWord(word, "operand", width);
  const result = digits.map(digit => DIGIT.get(-digit)).reverse().join("").replace(/^0+(?=.)/, "");
  return result;
}

export function subtractTritWords(left, right, { width = TAM_WORD_TRITS } = {}) {
  const negatedRight = negateTritWord(right, { width });
  return addTritWords(left, negatedRight, { width });
}
