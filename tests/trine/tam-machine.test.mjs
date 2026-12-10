import test from "node:test";
import assert from "node:assert/strict";
import { createTAMMachine, TAM_V1_OPCODES } from "../../src/trine/tam-machine.mjs";
import { decodeBalancedTernary } from "../../src/trine/balanced-ternary.mjs";

test("TAM v1 machine declares object-instruction opcode set", () => {
  assert.deepEqual(TAM_V1_OPCODES, ["LOAD", "MOV", "ADD", "SUB", "MUL", "DIV", "NEG", "CMP", "HALT"]);
});

test("machine executes a complete arithmetic program and halts", () => {
  const machine = createTAMMachine({
    registerCount: 4,
    program: [
      { op: "LOAD", dst: 0, value: 17n },
      { op: "LOAD", dst: 1, value: 5n },
      { op: "ADD", dst: 2, left: 0, right: 1 },
      { op: "SUB", dst: 2, left: 2, right: 1 },
      { op: "MUL", dst: 3, left: 2, right: 1 },
      { op: "HALT" }
    ]
  });
  const result = machine.run();
  assert.equal(result.reason, "HALTED");
  assert.equal(result.executed, 6);
  assert.equal(decodeBalancedTernary(result.state.registers[3]), 85n);
  assert.equal(result.state.steps, 6);
  assert.equal(result.state.pc, 5);
  assert.equal(result.state.halted, true);
});

test("MOV and NEG update destination registers and arithmetic flags", () => {
  const machine = createTAMMachine({
    registerCount: 3,
    program: [
      { op: "LOAD", dst: 0, value: "+-" },
      { op: "MOV", dst: 1, src: 0 },
      { op: "NEG", dst: 2, src: 1 },
      { op: "HALT" }
    ]
  });
  const result = machine.run();
  assert.equal(decodeBalancedTernary(result.state.registers[2]), -2n);
  assert.equal(result.state.flags.negative, true);
});

test("CMP updates relational flags without writing a register", () => {
  const machine = createTAMMachine({
    registerCount: 2,
    program: [
      { op: "LOAD", dst: 0, value: -3n },
      { op: "LOAD", dst: 1, value: 3n },
      { op: "CMP", left: 0, right: 1 },
      { op: "HALT" }
    ]
  });
  const result = machine.run();
  assert.equal(result.state.flags.less_than, true);
  assert.equal(result.state.flags.equal_to, false);
  assert.equal(result.state.flags.greater_than, false);
});

test("division by zero fails atomically without advancing the machine", () => {
  const machine = createTAMMachine({
    registerCount: 2,
    program: [
      { op: "LOAD", dst: 0, value: 9n },
      { op: "LOAD", dst: 1, value: 0n },
      { op: "DIV", dst: 0, left: 0, right: 1 }
    ]
  });
  machine.step();
  machine.step();
  assert.throws(() => machine.step(), error => error.code === "DIVISION_BY_ZERO");
  assert.equal(machine.snapshot().pc, 2);
  assert.equal(machine.snapshot().steps, 2);
  assert.equal(decodeBalancedTernary(machine.snapshot().registers[0]), 9n);
});

test("invalid program and register references are rejected before execution", () => {
  assert.throws(() => createTAMMachine({ registerCount: 2, program: [{ op: "JUMP", target: 0 }] }),
    error => error.code === "TAM_ILLEGAL_OPCODE");
  assert.throws(() => createTAMMachine({ registerCount: 2, program: [{ op: "LOAD", dst: 2, value: 1n }] }),
    error => error.code === "TAM_REGISTER_INDEX");
});

test("step limit is deterministic and stepping after HALT is inert", () => {
  const machine = createTAMMachine({
    registerCount: 1,
    program: [{ op: "LOAD", dst: 0, value: 1n }, { op: "HALT" }]
  });
  const limited = machine.run({ maxSteps: 1 });
  assert.equal(limited.reason, "STEP_LIMIT");
  assert.equal(limited.state.pc, 1);
  machine.step();
  const afterHalt = machine.step();
  assert.equal(afterHalt.executed, false);
  assert.equal(afterHalt.reason, "HALTED");
});
