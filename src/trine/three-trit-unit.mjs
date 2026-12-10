import { addTritWords, negateTritWord, subtractTritWords } from "./alu.mjs";

export const THREE_TRIT_WIDTH = 3;

export function executeThreeTritUnit({ operation, left, right = "0" }) {
  if (typeof left !== "string") throw new TypeError("left operand must be a balanced-ternary string");
  if (typeof right !== "string") throw new TypeError("right operand must be a balanced-ternary string");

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
      const error = new TypeError("unsupported three-trit operation");
      error.code = "UNSUPPORTED_OPERATION";
      throw error;
    }
  }

  return Object.freeze({
    unit: "TRINE-TAU-003",
    operation,
    ...result
  });
}
