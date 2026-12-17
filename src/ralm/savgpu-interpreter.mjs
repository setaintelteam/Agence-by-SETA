const DEFAULT_LIMITS = Object.freeze({
  maxInstructions: 10_000,
  maxRegisters: 256,
  maxIntegerBits: 4096
});

function integer(value, name) {
  if (typeof value !== "bigint") throw new TypeError(`${name} must be a BigInt`);
  return value;
}

function registerIndex(value, registerCount, name) {
  if (!Number.isSafeInteger(value) || value < 0 || value >= registerCount) {
    throw new RangeError(`${name} register index is out of range`);
  }
  return value;
}

function assertInstructionKeys(instruction, allowed) {
  for (const key of Object.keys(instruction)) {
    if (!allowed.includes(key)) throw new TypeError(`unsupported instruction field: ${key}`);
  }
  for (const key of allowed) {
    if (key !== "op" && !Object.hasOwn(instruction, key)) throw new TypeError(`missing instruction field: ${key}`);
  }
}

function checkBits(value, maxBits) {
  const magnitude = value < 0n ? -value : value;
  if (magnitude !== 0n && magnitude.toString(2).length > maxBits) {
    throw new RangeError("integer result exceeds configured bit width");
  }
  return value;
}

export function executeArithmeticProgram(program, {
  registerCount = 16,
  maxInstructions = DEFAULT_LIMITS.maxInstructions,
  maxIntegerBits = DEFAULT_LIMITS.maxIntegerBits,
  outputRegister = 0
} = {}) {
  if (!Array.isArray(program)) throw new TypeError("program must be an instruction array");
  if (!Number.isSafeInteger(registerCount) || registerCount < 1 || registerCount > DEFAULT_LIMITS.maxRegisters) throw new RangeError("registerCount is outside supported bounds");
  if (!Number.isSafeInteger(maxInstructions) || maxInstructions < 1 || maxInstructions > DEFAULT_LIMITS.maxInstructions) throw new RangeError("maxInstructions is outside supported bounds");
  if (!Number.isSafeInteger(maxIntegerBits) || maxIntegerBits < 1 || maxIntegerBits > DEFAULT_LIMITS.maxIntegerBits) throw new RangeError("maxIntegerBits is outside supported bounds");
  registerIndex(outputRegister, registerCount, "output");
  if (program.length > maxInstructions) throw new RangeError("program exceeds instruction budget");

  const registers = Array.from({ length: registerCount }, () => 0n);
  let halted = false;
  let executed = 0;

  for (const instruction of program) {
    if (halted) throw new Error("instructions after HALT are not permitted");
    if (!instruction || typeof instruction !== "object" || Array.isArray(instruction)) throw new TypeError("instruction must be an object");
    const { op } = instruction;
    executed += 1;
    switch (op) {
      case "CONST": {
        assertInstructionKeys(instruction, ["op", "dst", "value"]);
        const dst = registerIndex(instruction.dst, registerCount, "dst");
        if (typeof instruction.value !== "string" || !/^(0|-?[1-9][0-9]*)$/.test(instruction.value)) throw new TypeError("CONST value must be a canonical base-10 integer string");
        const digits = instruction.value.startsWith("-") ? instruction.value.length - 1 : instruction.value.length;
        if (digits > Math.ceil(maxIntegerBits * Math.LOG10E * Math.LN2)) throw new RangeError("integer constant exceeds configured bit width");
        registers[dst] = checkBits(BigInt(instruction.value), maxIntegerBits);
        break;
      }
      case "ADD":
      case "SUB":
      case "MUL":
      case "DIV_TRUNC": {
        assertInstructionKeys(instruction, ["op", "dst", "a", "b"]);
        const dst = registerIndex(instruction.dst, registerCount, "dst");
        const a = registers[registerIndex(instruction.a, registerCount, "a")];
        const b = registers[registerIndex(instruction.b, registerCount, "b")];
        if (op === "DIV_TRUNC" && b === 0n) throw new RangeError("division by zero");
        const result = op === "ADD" ? a + b : op === "SUB" ? a - b : op === "MUL" ? a * b : a / b;
        registers[dst] = checkBits(result, maxIntegerBits);
        break;
      }
      case "NEG": {
        assertInstructionKeys(instruction, ["op", "dst", "a"]);
        const dst = registerIndex(instruction.dst, registerCount, "dst");
        registers[dst] = checkBits(-registers[registerIndex(instruction.a, registerCount, "a")], maxIntegerBits);
        break;
      }
      case "HALT":
        assertInstructionKeys(instruction, ["op"]);
        halted = true;
        break;
      default:
        throw new Error(`unsupported arithmetic opcode: ${String(op)}`);
    }
  }

  if (!halted) throw new Error("program terminated without HALT");
  return Object.freeze({
    output: registers[outputRegister].toString(),
    registers: Object.freeze(registers.map((value) => value.toString())),
    instructions_executed: executed,
    backend: "cpu-reference-interpreter",
    isa_version: "SAvGPU-ISA-0.1.0"
  });
}
