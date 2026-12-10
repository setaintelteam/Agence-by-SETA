import test from "node:test";
import assert from "node:assert/strict";
import {
  addTritWords, fullAdderTable, fullAdderTrit, negateTritWord, subtractTritWords
} from "../../src/trine/alu.mjs";
import { decodeBalancedTernary, encodeBalancedTernary, TAM_MAX, TAM_MIN } from "../../src/trine/balanced-ternary.mjs";

test("full adder covers all 27 trit input combinations", () => {
  const table = fullAdderTable();
  assert.equal(table.length, 27);
  for (const row of table) {
    assert.equal(row.a + row.b + row.carryIn, row.sum + 3 * row.carryOut);
    assert.ok(row.sum >= -1 && row.sum <= 1);
    assert.ok(row.carryOut >= -1 && row.carryOut <= 1);
  }
});

test("full adder known carry cases", () => {
  assert.deepEqual(fullAdderTrit(1, 1, 0), { sum: -1, carryOut: 1, sumDigit: "-" });
  assert.deepEqual(fullAdderTrit(-1, -1, 0), { sum: 1, carryOut: -1, sumDigit: "+" });
  assert.deepEqual(fullAdderTrit(1, 1, 1), { sum: 0, carryOut: 1, sumDigit: "0" });
  assert.deepEqual(fullAdderTrit(-1, -1, -1), { sum: 0, carryOut: -1, sumDigit: "0" });
});

test("trit-word addition matches reference for a broad signed range", () => {
  for (let left = -250n; left <= 250n; left += 1n) {
    for (let right = -25n; right <= 25n; right += 1n) {
      const result = addTritWords(encodeBalancedTernary(left), encodeBalancedTernary(right), { width: 6 });
      assert.equal(decodeBalancedTernary(result.result), left + right);
      assert.equal(result.signed_overflow, false);
    }
  }
});

test("27-trit signed boundaries are accepted and overflow is rejected", () => {
  assert.equal(decodeBalancedTernary(addTritWords(encodeBalancedTernary(TAM_MAX), "0").result), TAM_MAX);
  assert.equal(decodeBalancedTernary(addTritWords(encodeBalancedTernary(TAM_MIN), "0").result), TAM_MIN);
  assert.throws(() => addTritWords(encodeBalancedTernary(TAM_MAX), "+"), error => error.code === "TAM_WORD_OVERFLOW");
  assert.throws(() => addTritWords(encodeBalancedTernary(TAM_MIN), "-"), error => error.code === "TAM_WORD_OVERFLOW");
});

test("subtraction uses trit-wise complement and a zero carry-in", () => {
  assert.equal(negateTritWord("+-"), "-+");
  assert.equal(decodeBalancedTernary(subtractTritWords("+", "-").result), 2n);
  assert.equal(decodeBalancedTernary(subtractTritWords("-", "+").result), -2n);
  assert.equal(decodeBalancedTernary(subtractTritWords("++", "+").result), 2n);
});

test("three-trit add and subtract exhaustive pairs match integer reference", () => {
  for (let left = -13n; left <= 13n; left += 1n) {
    for (let right = -13n; right <= 13n; right += 1n) {
      const a = encodeBalancedTernary(left);
      const b = encodeBalancedTernary(right);
      const sum = left + right;
      const difference = left - right;
      if (sum >= -13n && sum <= 13n) {
        assert.equal(decodeBalancedTernary(addTritWords(a, b, { width: 3 }).result), sum);
      } else {
        assert.throws(() => addTritWords(a, b, { width: 3 }), error => error.code === "TAM_WORD_OVERFLOW");
      }
      if (difference >= -13n && difference <= 13n) {
        assert.equal(decodeBalancedTernary(subtractTritWords(a, b, { width: 3 }).result), difference);
      } else {
        assert.throws(() => subtractTritWords(a, b, { width: 3 }), error => error.code === "TAM_WORD_OVERFLOW");
      }
    }
  }
});

test("invalid trits, noncanonical words and excessive widths are rejected", () => {
  assert.throws(() => fullAdderTrit(2, 0, 0), /trit value/);
  assert.throws(() => addTritWords("0+", "+"), /canonical/);
  assert.throws(() => addTritWords("++++", "+", { width: 3 }), error => error.code === "TRIT_WIDTH_OVERFLOW");
});
