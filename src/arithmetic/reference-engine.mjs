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
