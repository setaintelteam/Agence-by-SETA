import {
  addTritWords, compareTritWords, negateTritWord, subtractTritWords
} from "./alu.mjs";

export const THREE_TRIT_WIDTH = 3;
export const THREE_TRIT_ALU_OPERATIONS = Object.freeze(["ADD", "SUB", "NEG", "CMP"]);

function resultFlags(result) {
  const value = result === "0" ? 0 : result[0] === "-" ? -1 : 1;
  return Object.freeze({ zero: value === 0, negative: value < 0, positive: value > 0 });
}

export function executeThreeTritUnit({ operation, left, right = "0" }) {
  if (typeof left !== "string") throw new TypeError("left operand must be a balanced-ternary string");
  if (typeof right !== "string") throw new TypeError("right operand must be a balanced-ternary string");

  if (operation === "CMP") {
    const comparison = compareTritWords(left, right, { width: THREE_TRIT_WIDTH });
    return Object.freeze({
      unit: "TRINE-TAU-003",
      operation,
      result: comparison.relation_digit,
      relation: comparison.relation,
      flags: Object.freeze({
        zero: comparison.equal_to,
        negative: comparison.less_than,
        positive: comparison.greater_than,
        less_than: comparison.less_than,
        equal_to: comparison.equal_to,
        greater_than: comparison.greater_than
      }),
      carry_out: 0,
      signed_overflow: false,
      width_trits: THREE_TRIT_WIDTH
    });
  }

  let result;
  switch (operation) {
    case "ADD":
      result = addTritWords(left, right, { width: THREE_TRIT_WIDTH });
      break;
    case "SUB":
      result = subtractTritWords(left, right, { width: THREE_TRIT_WIDTH });
      break;
    case "NEG":
      result = {
        result: negateTritWord(left, { width: THREE_TRIT_WIDTH }),
        carry_out: 0,
        signed_overflow: false,
        width_trits: THREE_TRIT_WIDTH
      };
      break;
    default: {
      const error = new TypeError("unsupported three-trit ALU operation");
      error.code = "UNSUPPORTED_OPERATION";
      throw error;
    }
  }

  return Object.freeze({
    unit: "TRINE-TAU-003",
    operation,
    ...result,
    flags: resultFlags(result.result)
  });
}
