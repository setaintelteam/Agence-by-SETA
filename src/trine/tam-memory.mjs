/**
 * Fixed-capacity, word-addressed TAM memory.
 * Addresses are non-negative host integers; each stored value is one signed
 * 27-trit TAM word. No paging, virtual memory, or device I/O is implied.
 */
import { assertTamWord, decodeBalancedTernary, encodeBalancedTernary, TAM_WORD_TRITS } from "./balanced-ternary.mjs";

function assertAddress(address, wordCount) {
  if (!Number.isSafeInteger(address) || address < 0 || address >= wordCount) {
    const error = new RangeError(`memory address must be an integer from 0 through ${wordCount - 1}`);
    error.code = "TAM_MEMORY_ADDRESS";
    throw error;
  }
}

function normalizeWord(value) {
  const integer = typeof value === "bigint"
    ? value
    : typeof value === "string"
      ? decodeBalancedTernary(value)
      : (() => { throw new TypeError("memory value must be a BigInt or canonical balanced-ternary string"); })();
  assertTamWord(integer);
  return encodeBalancedTernary(integer);
}

export function createTAMMemory({ wordCount } = {}) {
  if (!Number.isSafeInteger(wordCount) || wordCount < 1) {
    throw new TypeError("wordCount must be a positive safe integer");
  }
  const words = Array(wordCount).fill("0");
  return Object.freeze({
    wordCount,
    wordWidth: TAM_WORD_TRITS,
    read(address) {
      assertAddress(address, wordCount);
      return words[address];
    },
    readInteger(address) {
      assertAddress(address, wordCount);
      return decodeBalancedTernary(words[address]);
    },
    write(address, value) {
      assertAddress(address, wordCount);
      const canonical = normalizeWord(value);
      words[address] = canonical;
      return canonical;
    },
    clear(address) {
      assertAddress(address, wordCount);
      words[address] = "0";
      return "0";
    },
    snapshot() {
      return Object.freeze(words.slice());
    }
  });
}
