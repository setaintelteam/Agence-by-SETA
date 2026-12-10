import test from "node:test";
import assert from "node:assert/strict";
import { executeThreeTritUnit, THREE_TRIT_ALU_OPERATIONS, THREE_TRIT_WIDTH } from "../../src/trine/three-trit-unit.mjs";
import { decodeBalancedTernary, encodeBalancedTernary } from "../../src/trine/balanced-ternary.mjs";

test("three-trit ALU exposes its operation set and arithmetic flags", () => {
  assert.equal(THREE_TRIT_WIDTH, 3);
  assert.deepEqual(THREE_TRIT_ALU_OPERATIONS, ["ADD", "SUB", "NEG", "CMP"]);
  assert.equal(executeThreeTritUnit({ operation: "ADD", left: "+-", right: "-+" }).result, "0");
  assert.equal(decodeBalancedTernary(executeThreeTritUnit({ operation: "SUB", left: "++", right: "+" }).result), 2n);
  assert.equal(decodeBalancedTernary(executeThreeTritUnit({ operation: "NEG", left: "+-" }).result), -2n);
  assert.deepEqual(executeThreeTritUnit({ operation: "ADD", left: "+", right: "-" }).flags,
    { zero: true, negative: false, positive: false });
});

test("comparison flags distinguish less, equal and greater", () => {
  assert.equal(executeThreeTritUnit({ operation: "CMP", left: "-", right: "+" }).flags.less_than, true);
  assert.equal(executeThreeTritUnit({ operation: "CMP", left: "+-", right: "+-" }).flags.equal_to, true);
  assert.equal(executeThreeTritUnit({ operation: "CMP", left: "+", right: "-" }).flags.greater_than, true);
});

test("all three-trit comparison pairs match signed integer ordering", () => {
  for (let left = -13n; left <= 13n; left += 1n) {
    for (let right = -13n; right <= 13n; right += 1n) {
      const actual = executeThreeTritUnit({
        operation: "CMP",
        left: encodeBalancedTernary(left),
        right: encodeBalancedTernary(right)
      });
      const expected = left < right ? -1 : left > right ? 1 : 0;
      assert.equal(actual.relation, expected);
      assert.equal(actual.result, expected < 0 ? "-" : expected > 0 ? "+" : "0");
    }
  }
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
