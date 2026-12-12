import test from "node:test";
import assert from "node:assert/strict";
import { executeIntegerOperation, toBalancedTernary, fromBalancedTernary } from "../../src/arithmetic/reference-engine.mjs";

test("adds exact integers beyond JavaScript safe integer range", () => {
  assert.deepEqual(executeIntegerOperation({ operation: "add", operands: ["9007199254740993", "7"] }), {
    operation: "add", result: "9007199254741000"
  });
});

test("multiplies large exact integers", () => {
  assert.equal(executeIntegerOperation({ operation: "multiply", operands: ["123456789", "987654321"] }).result, "121932631112635269");
});

test("division returns quotient and remainder with truncation toward zero", () => {
  assert.deepEqual(executeIntegerOperation({ operation: "divide", operands: ["-17", "5"] }), {
    operation: "divide", quotient: "-3", remainder: "-2", division_semantics: "truncation_toward_zero"
  });
});

test("rejects division by zero", () => {
  assert.throws(() => executeIntegerOperation({ operation: "divide", operands: ["1", "0"] }), /division_by_zero/);
});

test("rejects noncanonical integers and implicit decimal conversion", () => {
  for (const value of ["01", "-0", "+1", "1.0", "1e3", 1]) {
    assert.throws(() => executeIntegerOperation({ operation: "add", operands: [value, "1"] }), /invalid_integer_operand_1/);
  }
});

test("rejects unsupported operations and malformed requests", () => {
  assert.throws(() => executeIntegerOperation({ operation: "power", operands: ["2", "8"] }), /unsupported_integer_operation/);
  assert.throws(() => executeIntegerOperation({ operation: "add", operands: ["1"] }), /exactly_two_operands_required/);
  assert.throws(() => executeIntegerOperation([]), /operation_request_must_be_object/);
});

test("rejects oversized operands and results", () => {
  assert.throws(() => executeIntegerOperation({ operation: "add", operands: ["9".repeat(1001), "1"] }), /invalid_integer_operand_1|integer_operand_too_large_1/);
  assert.throws(() => executeIntegerOperation({ operation: "multiply", operands: ["9".repeat(600), "9".repeat(600)] }), /integer_result_too_large/);
});


test("encodes canonical balanced-ternary values", () => {
  const vectors = [["0", "0"], ["1", "+"], ["2", "+-"], ["3", "+0"], ["4", "++"], ["-1", "-"], ["-2", "-+"], ["-3", "-0"]];
  for (const [decimal, ternary] of vectors) assert.equal(toBalancedTernary(decimal), ternary);
});

test("round-trips large positive and negative balanced-ternary values", () => {
  for (const value of ["123456789012345678901234567890", "-123456789012345678901234567890"]) {
    assert.equal(fromBalancedTernary(toBalancedTernary(value)), value);
  }
});

test("rejects malformed and noncanonical balanced-ternary words", () => {
  for (const value of ["", "00", "0+", "++x", "  +", "++- "]) {
    assert.throws(() => fromBalancedTernary(value), /invalid_balanced_ternary_word/);
  }
});
