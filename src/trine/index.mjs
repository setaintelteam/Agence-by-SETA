export {
  TAM_MAX,
  TAM_MIN,
  TAM_WORD_TRITS,
  add,
  assertTamWord,
  decodeBalancedTernary,
  divide,
  encodeBalancedTernary,
  executeArithmetic,
  multiply,
  negate,
  subtract
} from "./balanced-ternary.mjs";

export {
  addTritWords,
  compareTritWords,
  fullAdderTable,
  fullAdderTrit,
  negateTritWord,
  subtractTritWords
} from "./alu.mjs";

export {
  executeThreeTritUnit,
  THREE_TRIT_ALU_OPERATIONS,
  THREE_TRIT_WIDTH
} from "./three-trit-unit.mjs";

export {
  createTAMRegisterFile,
  TAM_REGISTER_WORD_BOUNDS
} from "./register-file.mjs";

export {
  createTAMMachine,
  TAM_V1_OPCODES
} from "./tam-machine.mjs";

export {
  createTAMMemory
} from "./tam-memory.mjs";
