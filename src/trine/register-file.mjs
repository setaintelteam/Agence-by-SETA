import {
  assertTamWord, decodeBalancedTernary, encodeBalancedTernary,
  TAM_MAX, TAM_MIN, TAM_WORD_TRITS
} from "./balanced-ternary.mjs";

function assertRegisterIndex(index, registerCount) {
  if (!Number.isInteger(index) || index < 0 || index >= registerCount) {
    const error = new RangeError(`register index must be an integer from 0 through ${registerCount - 1}`);
    error.code = "TAM_REGISTER_INDEX";
    throw error;
  }
}

function normalizeWord(value) {
  let integer;
  if (typeof value === "bigint") {
    integer = value;
  } else if (typeof value === "string") {
    integer = decodeBalancedTernary(value);
  } else {
    throw new TypeError("register value must be a BigInt or canonical balanced-ternary string");
  }
  assertTamWord(integer);
  return encodeBalancedTernary(integer);
}

/**
 * Create a configurable TAM register bank.
 * Register count is an explicit deployment/configuration choice; this module
 * does not prescribe an architectural register count or special-purpose registers.
 */
export function createTAMRegisterFile({ registerCount } = {}) {
  if (!Number.isInteger(registerCount) || registerCount < 1) {
    throw new TypeError("registerCount must be a positive integer");
  }

  const registers = Array(registerCount).fill("0");

  return Object.freeze({
    registerCount,
    wordWidth: TAM_WORD_TRITS,
    read(index) {
      assertRegisterIndex(index, registerCount);
      return registers[index];
    },
    readInteger(index) {
      assertRegisterIndex(index, registerCount);
      return decodeBalancedTernary(registers[index]);
    },
    write(index, value) {
      assertRegisterIndex(index, registerCount);
      const canonical = normalizeWord(value);
      registers[index] = canonical;
      return canonical;
    },
    clear(index) {
      assertRegisterIndex(index, registerCount);
      registers[index] = "0";
      return "0";
    },
    snapshot() {
      return Object.freeze(registers.slice());
    }
  });
}

export const TAM_REGISTER_WORD_BOUNDS = Object.freeze({
  minimum: TAM_MIN,
  maximum: TAM_MAX,
  width_trits: TAM_WORD_TRITS
});
