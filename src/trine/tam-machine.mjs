import { executeArithmetic, decodeBalancedTernary, assertTamWord } from "./balanced-ternary.mjs";
import { createTAMRegisterFile } from "./register-file.mjs";
import { createTAMMemory } from "./tam-memory.mjs";

export const TAM_V1_OPCODES = Object.freeze([
  "LOAD", "MOV", "LD", "ST", "ADD", "SUB", "MUL", "DIV", "NEG", "CMP", "HALT"
]);

function registerIndex(value, registerCount, field) {
  if (!Number.isInteger(value) || value < 0 || value >= registerCount) {
    const error = new RangeError(`${field} must identify a register from 0 through ${registerCount - 1}`);
    error.code = "TAM_REGISTER_INDEX";
    throw error;
  }
  return value;
}

function memoryAddress(value, memorySize, field = "address") {
  if (!Number.isSafeInteger(value) || value < 0 || value >= memorySize) {
    const error = new RangeError(`${field} must identify a memory word from 0 through ${memorySize - 1}`);
    error.code = "TAM_MEMORY_ADDRESS";
    throw error;
  }
  return value;
}

function assertInstruction(instruction, pc, registerCount, memorySize) {
  if (!instruction || typeof instruction !== "object" || Array.isArray(instruction)) {
    throw new TypeError(`instruction at PC ${pc} must be an object`);
  }
  if (!TAM_V1_OPCODES.includes(instruction.op)) {
    const error = new TypeError(`unsupported TAM opcode at PC ${pc}: ${String(instruction.op)}`);
    error.code = "TAM_ILLEGAL_OPCODE";
    throw error;
  }
  const reg = (field) => registerIndex(instruction[field], registerCount, field);
  switch (instruction.op) {
    case "LOAD":
      reg("dst");
      if (!(typeof instruction.value === "bigint" || typeof instruction.value === "string")) {
        throw new TypeError("LOAD value must be a BigInt or balanced-ternary string");
      }
      if (typeof instruction.value === "string") decodeBalancedTernary(instruction.value);
      break;
    case "MOV":
    case "NEG":
      reg("dst");
      reg("src");
      break;
    case "LD":
      reg("dst");
      memoryAddress(instruction.address, memorySize);
      break;
    case "ST":
      reg("src");
      memoryAddress(instruction.address, memorySize);
      break;
    case "ADD":
    case "SUB":
    case "MUL":
    case "DIV":
      reg("dst");
      reg("left");
      reg("right");
      break;
    case "CMP":
      reg("left");
      reg("right");
      break;
    case "HALT":
      break;
  }
  return instruction;
}

function arithmeticFlags(value) {
  return Object.freeze({
    zero: value === 0n,
    negative: value < 0n,
    positive: value > 0n,
    less_than: false,
    equal_to: false,
    greater_than: false
  });
}

function canonicalProgram(program) {
  return program.map(instruction => Object.fromEntries(
    Object.entries(instruction).map(([key, value]) => [key, typeof value === "bigint" ? value.toString() : value])
  ));
}

/** Create a TAM v1 object-instruction interpreter, not a binary ISA decoder. */
export function createTAMMachine({ registerCount, memorySize = 0, program } = {}) {
  if (!Array.isArray(program)) throw new TypeError("program must be an array of instruction objects");
  if (!Number.isSafeInteger(memorySize) || memorySize < 0) {
    throw new TypeError("memorySize must be a non-negative safe integer");
  }
  const registerFile = createTAMRegisterFile({ registerCount });
  const memory = memorySize > 0 ? createTAMMemory({ wordCount: memorySize }) : null;
  const code = program.map((instruction, pc) =>
    Object.freeze({ ...assertInstruction(instruction, pc, registerCount, memorySize) })
  );
  const programIdentity = JSON.stringify(canonicalProgram(code));
  let pc = 0;
  let steps = 0;
  let halted = false;
  let flags = arithmeticFlags(0n);
  let trace = [];

  function snapshot() {
    return Object.freeze({
      pc, steps, halted, flags,
      registers: registerFile.snapshot(),
      memory: memory ? memory.snapshot() : Object.freeze([]),
      trace: Object.freeze(trace.slice())
    });
  }

  function step() {
    if (halted) return Object.freeze({ executed: false, reason: "HALTED", state: snapshot() });
    if (pc >= code.length) {
      halted = true;
      return Object.freeze({ executed: false, reason: "END_OF_PROGRAM", state: snapshot() });
    }

    const instruction = code[pc];
    const currentPc = pc;
    let result = null;

    switch (instruction.op) {
      case "LOAD":
        result = registerFile.write(instruction.dst, instruction.value);
        flags = arithmeticFlags(registerFile.readInteger(instruction.dst));
        break;
      case "MOV": {
        const value = registerFile.read(instruction.src);
        result = registerFile.write(instruction.dst, value);
        flags = arithmeticFlags(registerFile.readInteger(instruction.dst));
        break;
      }
      case "LD": {
        const value = memory.read(instruction.address);
        result = registerFile.write(instruction.dst, value);
        flags = arithmeticFlags(registerFile.readInteger(instruction.dst));
        break;
      }
      case "ST": {
        const value = registerFile.read(instruction.src);
        result = memory.write(instruction.address, value);
        flags = arithmeticFlags(registerFile.readInteger(instruction.src));
        break;
      }
      case "ADD":
      case "SUB":
      case "MUL":
      case "DIV": {
        const left = registerFile.readInteger(instruction.left);
        const right = registerFile.readInteger(instruction.right);
        const arithmetic = executeArithmetic({ operation: instruction.op, left, right });
        result = registerFile.write(instruction.dst, BigInt(arithmetic.result_integer));
        flags = arithmeticFlags(BigInt(arithmetic.result_integer));
        break;
      }
      case "NEG": {
        const left = registerFile.readInteger(instruction.src);
        const arithmetic = executeArithmetic({ operation: "NEG", left });
        result = registerFile.write(instruction.dst, BigInt(arithmetic.result_integer));
        flags = arithmeticFlags(BigInt(arithmetic.result_integer));
        break;
      }
      case "CMP": {
        const left = registerFile.readInteger(instruction.left);
        const right = registerFile.readInteger(instruction.right);
        const relation = left < right ? -1 : left > right ? 1 : 0;
        flags = Object.freeze({
          zero: relation === 0, negative: relation < 0, positive: relation > 0,
          less_than: relation < 0, equal_to: relation === 0, greater_than: relation > 0
        });
        result = relation;
        break;
      }
      case "HALT":
        halted = true;
        result = "HALT";
        break;
    }

    steps += 1;
    if (!halted) pc += 1;
    const record = Object.freeze({
      step: steps, pc: currentPc, op: instruction.op,
      result: typeof result === "bigint" ? result.toString() : result
    });
    trace.push(record);
    return Object.freeze({ executed: true, instruction: record, state: snapshot() });
  }

  function run({ maxSteps = 10000 } = {}) {
    if (!Number.isInteger(maxSteps) || maxSteps < 1) {
      throw new TypeError("maxSteps must be a positive integer");
    }
    let executed = 0;
    while (!halted && pc < code.length && executed < maxSteps) {
      step();
      executed += 1;
    }
    const reason = halted ? "HALTED" : pc >= code.length ? "END_OF_PROGRAM" : "STEP_LIMIT";
    if (reason === "END_OF_PROGRAM") halted = true;
    return Object.freeze({ reason, executed, state: snapshot() });
  }

  function serialize() {
    return JSON.stringify({
      format: "TAM_STATE_V1",
      registerCount,
      memorySize,
      program: canonicalProgram(code),
      pc, steps, halted, flags,
      registers: registerFile.snapshot(),
      memory: memory ? memory.snapshot() : [],
      trace
    });
  }

  function restore(serialized) {
    let state;
    try {
      state = typeof serialized === "string" ? JSON.parse(serialized) : serialized;
    } catch {
      throw new TypeError("serialized TAM state must contain valid JSON");
    }
    if (!state || state.format !== "TAM_STATE_V1" ||
        state.registerCount !== registerCount || state.memorySize !== memorySize ||
        JSON.stringify(state.program) !== programIdentity) {
      const error = new TypeError("TAM state format or machine configuration does not match");
      error.code = "TAM_STATE_MISMATCH";
      throw error;
    }
    if (!Number.isInteger(state.pc) || state.pc < 0 || state.pc > code.length ||
        !Number.isSafeInteger(state.steps) || state.steps < 0 ||
        typeof state.halted !== "boolean" ||
        !Array.isArray(state.registers) || state.registers.length !== registerCount ||
        !Array.isArray(state.memory) || state.memory.length !== memorySize ||
        !Array.isArray(state.trace)) {
      throw new TypeError("serialized TAM state has invalid machine fields");
    }
    const expectedFlags = ["zero", "negative", "positive", "less_than", "equal_to", "greater_than"];
    if (!state.flags || expectedFlags.some(key => typeof state.flags[key] !== "boolean")) {
      throw new TypeError("serialized TAM state has invalid flags");
    }
    // Validate all words before mutating any machine state.
    for (const word of [...state.registers, ...state.memory]) decodeBalancedTernary(word);
    for (let index = 0; index < registerCount; index += 1) registerFile.write(index, state.registers[index]);
    for (let index = 0; index < memorySize; index += 1) memory.write(index, state.memory[index]);
    pc = state.pc;
    steps = state.steps;
    halted = state.halted;
    flags = Object.freeze(Object.fromEntries(expectedFlags.map(key => [key, state.flags[key]])));
    trace = state.trace.map(record => Object.freeze({ ...record }));
    return snapshot();
  }

  return Object.freeze({
    registerCount,
    memorySize,
    programLength: code.length,
    step,
    run,
    snapshot,
    serialize,
    restore
  });
}
