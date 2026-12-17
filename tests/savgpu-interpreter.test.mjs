import test from "node:test";
import assert from "node:assert/strict";
import { executeArithmeticProgram } from "../src/ralm/savgpu-interpreter.mjs";

test("executes exact integer arithmetic deterministically", () => {
  const result = executeArithmeticProgram([
    { op: "CONST", dst: 1, value: "9007199254740993" },
    { op: "CONST", dst: 2, value: "7" },
    { op: "MUL", dst: 3, a: 1, b: 2 },
    { op: "CONST", dst: 4, value: "3" },
    { op: "DIV_TRUNC", dst: 0, a: 3, b: 4 },
    { op: "HALT" }
  ]);
  assert.equal(result.output, "21016798261062317");
  assert.equal(result.backend, "cpu-reference-interpreter");
  assert.equal(result.instructions_executed, 6);
});

test("supports negative values and truncating signed division", () => {
  const result = executeArithmeticProgram([
    { op: "CONST", dst: 1, value: "-17" },
    { op: "CONST", dst: 2, value: "5" },
    { op: "DIV_TRUNC", dst: 0, a: 1, b: 2 },
    { op: "HALT" }
  ]);
  assert.equal(result.output, "-3");
});

test("supports add, subtract, multiply and negate", () => {
  const result = executeArithmeticProgram([
    { op: "CONST", dst: 1, value: "12" },
    { op: "CONST", dst: 2, value: "5" },
    { op: "ADD", dst: 3, a: 1, b: 2 },
    { op: "SUB", dst: 4, a: 3, b: 2 },
    { op: "MUL", dst: 5, a: 4, b: 2 },
    { op: "NEG", dst: 0, a: 5 },
    { op: "HALT" }
  ]);
  assert.equal(result.output, "-60");
});

test("rejects division by zero and integer overflow", () => {
  assert.throws(() => executeArithmeticProgram([
    { op: "CONST", dst: 1, value: "5" },
    { op: "CONST", dst: 2, value: "0" },
    { op: "DIV_TRUNC", dst: 0, a: 1, b: 2 },
    { op: "HALT" }
  ]), /division by zero/);
  assert.throws(() => executeArithmeticProgram([
    { op: "CONST", dst: 1, value: "7" },
    { op: "CONST", dst: 2, value: "7" },
    { op: "MUL", dst: 0, a: 1, b: 2 },
    { op: "HALT" }
  ], { maxIntegerBits: 5 }), /bit width/);
});

test("rejects malformed constants, registers and unsupported opcodes", () => {
  assert.throws(() => executeArithmeticProgram([{ op: "CONST", dst: 0, value: "01" }, { op: "HALT" }]), /canonical/);
  assert.throws(() => executeArithmeticProgram([{ op: "ADD", dst: 0, a: 0, b: 99 }, { op: "HALT" }]), /out of range/);
  assert.throws(() => executeArithmeticProgram([{ op: "EXEC", code: "bad" }, { op: "HALT" }]), /unsupported/);
  assert.throws(() => executeArithmeticProgram([{ op: "CONST", dst: 0, value: "1", code: "bad" }, { op: "HALT" }]), /unsupported instruction field/);
  assert.throws(() => executeArithmeticProgram([{ op: "ADD", dst: 0, a: 0 }, { op: "HALT" }]), /missing instruction field/);
});

test("requires HALT and rejects instructions after HALT", () => {
  assert.throws(() => executeArithmeticProgram([{ op: "CONST", dst: 0, value: "1" }]), /without HALT/);
  assert.throws(() => executeArithmeticProgram([{ op: "HALT" }, { op: "HALT" }]), /after HALT/);
});

test("enforces program and register limits", () => {
  assert.throws(() => executeArithmeticProgram([{ op: "HALT" }], { maxInstructions: 0 }), /maxInstructions/);
  assert.throws(() => executeArithmeticProgram([{ op: "HALT" }], { registerCount: 257 }), /registerCount/);
  assert.throws(() => executeArithmeticProgram([{ op: "HALT" }, { op: "HALT" }], { maxInstructions: 1 }), /instruction budget/);
});
