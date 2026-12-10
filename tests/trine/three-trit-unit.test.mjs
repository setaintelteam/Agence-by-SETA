import test from "node:test";
import assert from "node:assert/strict";
import { executeThreeTritUnit, THREE_TRIT_WIDTH } from "../../src/trine/three-trit-unit.mjs";
import { decodeBalancedTernary } from "../../src/trine/balanced-ternary.mjs";

test("three-trit unit reports its width and supports add/subtract/negate", () => {
  assert.equal(THREE_TRIT_WIDTH, 3);
  assert.equal(executeThreeTritUnit({ operation: "ADD", left: "+-", right: "-+" }).result, "0");
  assert.equal(decodeBalancedTernary(executeThreeTritUnit({ operation: "SUB", left: "++", right: "+" }).result), 2n);
  assert.equal(decodeBalancedTernary(executeThreeTritUnit({ operation: "NEG", left: "+-" }).result), -2n);
});

test("three-trit unit rejects overflow and unknown operations", () => {
  assert.throws(() => executeThreeTritUnit({ operation: "ADD", left: "+++", right: "+" }),
    error => error.code === "TAM_WORD_OVERFLOW");
  assert.throws(() => executeThreeTritUnit({ operation: "MUL", left: "+", right: "+" }),
    error => error.code === "UNSUPPORTED_OPERATION");
});

test("three-trit unit rejects operands wider than three trits", () => {
  assert.throws(() => executeThreeTritUnit({ operation: "NEG", left: "++++" }),
    error => error.code === "TRIT_WIDTH_OVERFLOW");
});
