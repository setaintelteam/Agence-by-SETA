import { executeArithmetic } from "./balanced-ternary.mjs";
import { createTAMRegisterFile } from "./register-file.mjs";

export const TAM_V1_OPCODES = Object.freeze([
  "LOAD", "MOV", "ADD", "SUB", "MUL", "DIV", "NEG", "CMP", "HALT"
]);

function registerIndex(value, registerCount, field) {
  if (!Number.isInteger(value) || value < 0 || value >= registerCount) {
    const error = new RangeError(`${field} must identify a register from 0 through ${registerCount - 1}`);
    error.code = "TAM_REGISTER_INDEX";
    throw error;
  }
  return value;
}

function assertInstruction(instruction, pc, registerCount) {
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
      break;
    case "MOV":
    case "NEG":
      reg("dst");
      reg("src");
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

/**
 * Create an executable TAM v1 object-instruction machine.
 * This is an interpreter contract, not a binary instruction encoding.
 */
export function createTAMMachine({ registerCount, program } = {}) {
  if (!Array.isArray(program)) throw new TypeError("program must be an array of instruction objects");
  const registerFile = createTAMRegisterFile({ registerCount });
  const code = program.map((instruction, pc) =>
    Object.freeze({ ...assertInstruction(instruction, pc, registerCount) })
  );
  let pc = 0;
  let steps = 0;
  let halted = false;
  let flags = arithmeticFlags(0n);
  const trace = [];

  function snapshot() {
    return Object.freeze({
      pc,
      steps,
      halted,
      flags,
      registers: registerFile.snapshot(),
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
          zero: relation === 0,
          negative: relation < 0,
          positive: relation > 0,
          less_than: relation < 0,
          equal_to: relation === 0,
          greater_than: relation > 0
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
      step: steps,
      pc: currentPc,
      op: instruction.op,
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

  return Object.freeze({
    registerCount,
    programLength: code.length,
    step,
    run,
    snapshot
  });
}
