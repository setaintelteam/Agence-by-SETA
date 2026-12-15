// Experimental TRINE reference arithmetic for the proposed TRINE-002 semantics.
// This module is a deterministic arithmetic reference, not a parser, compiler, or TAM VM.

export const TAM_WORD_WIDTH = 27;
export const TAM_MAX = (3n ** BigInt(TAM_WORD_WIDTH) - 1n) / 2n;
export const TAM_MIN = -TAM_MAX;

const TRIT_VALUES = new Map([["-", -1n], ["0", 0n], ["+", 1n]]);
const K3_VALUES = new Set(["FALSE", "UNKNOWN", "TRUE"]);

export function encodeBalancedTernary(input) {
  if (typeof input !== "bigint") throw new TypeError("TRINE integer input must be a bigint");
  if (input === 0n) return "0";
  let value = input;
  const digits = [];
  while (value !== 0n) {
    const remainder = value % 3n;
    if (remainder === 0n) {
      digits.push("0");
      value /= 3n;
    } else if (remainder === 1n) {
      digits.push("+");
      value = (value - 1n) / 3n;
    } else if (remainder === -1n) {
      digits.push("-");
      value = (value + 1n) / 3n;
    } else if (remainder === 2n) {
      digits.push("-");
      value = (value + 1n) / 3n;
    } else {
      digits.push("+");
      value = (value - 1n) / 3n;
    }
  }
  return digits.reverse().join("");
}

export function decodeBalancedTernary(literal) {
  if (typeof literal !== "string" || !/^[+0-]+$/.test(literal)) {
    throw new SyntaxError("invalid balanced-ternary literal");
  }
  if (literal.length > 1 && literal.startsWith("0")) {
    throw new SyntaxError("non-canonical leading zero trit");
  }
  return [...literal].reduce((value, digit) => value * 3n + TRIT_VALUES.get(digit), 0n);
}

export function toTAMWord(input) {
  if (typeof input !== "bigint") throw new TypeError("TAM input must be a bigint");
  if (input < TAM_MIN || input > TAM_MAX) throw new RangeError("TAM 27-trit word overflow");
  return encodeBalancedTernary(input).padStart(TAM_WORD_WIDTH, "0");
}

export function fromTAMWord(word) {
  if (typeof word !== "string" || word.length !== TAM_WORD_WIDTH || !/^[+0-]+$/.test(word)) {
    throw new SyntaxError("TAM word must contain exactly 27 valid trits");
  }
  const value = [...word].reduce((total, digit) => total * 3n + TRIT_VALUES.get(digit), 0n);
  if (value < TAM_MIN || value > TAM_MAX) throw new RangeError("TAM word outside signed range");
  return value;
}

export function tamAdd(leftWord, rightWord) {
  return toTAMWord(fromTAMWord(leftWord) + fromTAMWord(rightWord));
}

export function tamMultiply(leftWord, rightWord) {
  return toTAMWord(fromTAMWord(leftWord) * fromTAMWord(rightWord));
}

function assertK3(value) {
  if (!K3_VALUES.has(value)) throw new TypeError("K3 value must be FALSE, UNKNOWN, or TRUE");
}

export function k3Not(value) {
  assertK3(value);
  return value === "FALSE" ? "TRUE" : value === "TRUE" ? "FALSE" : "UNKNOWN";
}

export function k3And(left, right) {
  assertK3(left); assertK3(right);
  if (left === "FALSE" || right === "FALSE") return "FALSE";
  if (left === "TRUE" && right === "TRUE") return "TRUE";
  return "UNKNOWN";
}

export function k3Or(left, right) {
  assertK3(left); assertK3(right);
  if (left === "TRUE" || right === "TRUE") return "TRUE";
  if (left === "FALSE" && right === "FALSE") return "FALSE";
  return "UNKNOWN";
}

// Proposed TRINE integer division: quotient truncates toward zero;
// remainder has the dividend's sign and a = quotient * divisor + remainder.
export function divideInteger(left, right) {
  if (typeof left !== "bigint" || typeof right !== "bigint") {
    throw new TypeError("TRINE division operands must be bigints");
  }
  if (right === 0n) throw new RangeError("TRINE division by zero");
  return { quotient: left / right, remainder: left % right };
}
