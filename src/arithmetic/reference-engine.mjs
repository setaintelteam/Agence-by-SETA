const INTEGER = /^(0|-?[1-9][0-9]*)$/;
const MAX_DIGITS = 1000;
const OPERATIONS = new Set(["add", "subtract", "multiply", "divide"]);

function parseInteger(value, index) {
  if (typeof value !== "string" || value.length > MAX_DIGITS + 1 || !INTEGER.test(value)) {
    throw new TypeError(`invalid_integer_operand_${index}`);
  }
  const digits = value[0] === "-" ? value.length - 1 : value.length;
  if (digits > MAX_DIGITS) throw new RangeError(`integer_operand_too_large_${index}`);
  return BigInt(value);
}

function formatInteger(value) {
  const output = value.toString(10);
  const digits = output[0] === "-" ? output.length - 1 : output.length;
  if (digits > MAX_DIGITS) throw new RangeError("integer_result_too_large");
  return output;
}

/**
 * Deterministic exact-integer reference operations.
 * Inputs and outputs are canonical base-10 integer strings; no floating-point
 * conversion, implicit rounding, external I/O, or dynamic code execution occurs.
 */
export function executeIntegerOperation(request) {
  if (request === null || typeof request !== "object" || Array.isArray(request)) {
    throw new TypeError("operation_request_must_be_object");
  }
  if (!OPERATIONS.has(request.operation)) throw new RangeError("unsupported_integer_operation");
  if (!Array.isArray(request.operands) || request.operands.length !== 2) {
    throw new TypeError("exactly_two_operands_required");
  }
  const left = parseInteger(request.operands[0], 1);
  const right = parseInteger(request.operands[1], 2);

  switch (request.operation) {
    case "add": return Object.freeze({ operation: "add", result: formatInteger(left + right) });
    case "subtract": return Object.freeze({ operation: "subtract", result: formatInteger(left - right) });
    case "multiply": return Object.freeze({ operation: "multiply", result: formatInteger(left * right) });
    case "divide": {
      if (right === 0n) throw new RangeError("division_by_zero");
      return Object.freeze({
        operation: "divide",
        quotient: formatInteger(left / right),
        remainder: formatInteger(left % right),
        division_semantics: "truncation_toward_zero"
      });
    }
    default: throw new RangeError("unsupported_integer_operation");
  }
}


const BALANCED_DIGITS = new Set(["-", "0", "+"]);
const MAX_TRITS = 2100;

/** Convert a canonical base-10 integer string into balanced ternary (-, 0, +). */
export function toBalancedTernary(value) {
  let number = parseInteger(value, 1);
  if (number === 0n) return "0";
  const digits = [];
  while (number !== 0n) {
    const remainder = ((number % 3n) + 3n) % 3n;
    if (remainder === 0n) {
      digits.push("0");
      number /= 3n;
    } else if (remainder === 1n) {
      digits.push("+");
      number = (number - 1n) / 3n;
    } else {
      digits.push("-");
      number = (number + 1n) / 3n;
    }
    if (digits.length > MAX_TRITS) throw new RangeError("balanced_ternary_result_too_large");
  }
  return digits.reverse().join("");
}

/** Convert a canonical balanced-ternary word into a base-10 integer string. */
export function fromBalancedTernary(word) {
  if (typeof word !== "string" || word.length < 1 || word.length > MAX_TRITS
    || [...word].some((digit) => !BALANCED_DIGITS.has(digit))
    || (word.length > 1 && word[0] === "0")) {
    throw new TypeError("invalid_balanced_ternary_word");
  }
  let number = 0n;
  for (const digit of word) {
    number *= 3n;
    if (digit === "+") number += 1n;
    else if (digit === "-") number -= 1n;
  }
  return formatInteger(number);
}
