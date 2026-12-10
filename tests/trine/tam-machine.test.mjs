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

test("LD and ST move complete 27-trit words between registers and bounded memory", () => {
  const machine = createTAMMachine({
    registerCount: 2,
    memorySize: 3,
    program: [
      { op: "LOAD", dst: 0, value: 123456789n },
      { op: "ST", src: 0, address: 2 },
      { op: "LOAD", dst: 0, value: 0n },
      { op: "LD", dst: 1, address: 2 },
      { op: "HALT" }
    ]
  });
  const result = machine.run();
  assert.equal(result.reason, "HALTED");
  assert.equal(decodeBalancedTernary(result.state.registers[1]), 123456789n);
  assert.equal(result.state.memory[2], result.state.registers[1]);
  assert.equal(result.state.memory[0], "0");
});

test("memory instructions require explicit capacity and reject out-of-range addresses", () => {
  assert.throws(() => createTAMMachine({
    registerCount: 1, program: [{ op: "LD", dst: 0, address: 0 }]
  }), error => error.code === "TAM_MEMORY_ADDRESS");
  assert.throws(() => createTAMMachine({
    registerCount: 1, memorySize: 2, program: [{ op: "ST", src: 0, address: 2 }]
  }), error => error.code === "TAM_MEMORY_ADDRESS");
});

test("machine checkpoints serialize and restore registers, memory, flags, PC, and trace", () => {
  const program = [
    { op: "LOAD", dst: 0, value: 41n },
    { op: "ST", src: 0, address: 1 },
    { op: "LOAD", dst: 0, value: 1n },
    { op: "ADD", dst: 0, left: 0, right: 0 },
    { op: "HALT" }
  ];
  const machine = createTAMMachine({ registerCount: 2, memorySize: 2, program });
  machine.run({ maxSteps: 2 });
  const checkpoint = machine.serialize();
  machine.step();
  machine.step();
  const restored = machine.restore(checkpoint);
  assert.equal(restored.pc, 2);
  assert.equal(restored.steps, 2);
  assert.equal(decodeBalancedTernary(restored.memory[1]), 41n);
  assert.equal(restored.trace.length, 2);
  const completed = machine.run();
  assert.equal(completed.reason, "HALTED");
  assert.equal(decodeBalancedTernary(completed.state.registers[0]), 2n);
});

test("checkpoint restore rejects a different program or malformed word without partial mutation", () => {
  const machine = createTAMMachine({
    registerCount: 1, memorySize: 1,
    program: [{ op: "LOAD", dst: 0, value: 7n }, { op: "HALT" }]
  });
  machine.step();
  const before = machine.snapshot();
  const bad = JSON.parse(machine.serialize());
  bad.registers[0] = "00+";
  assert.throws(() => machine.restore(JSON.stringify(bad)));
  assert.deepEqual(machine.snapshot().registers, before.registers);
  const other = createTAMMachine({
    registerCount: 1, memorySize: 1,
    program: [{ op: "LOAD", dst: 0, value: 8n }, { op: "HALT" }]
  });
  assert.throws(() => other.restore(machine.serialize()), error => error.code === "TAM_STATE_MISMATCH");
});
