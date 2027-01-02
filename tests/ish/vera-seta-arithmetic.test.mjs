import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  addBalancedTernaryRows,
  decodeBalancedTernary,
  encodeBalancedTernary,
  parseBalancedTernary
} from "../../src/ish/vera-seta-arithmetic.mjs";

const vectors = JSON.parse(readFileSync(new URL("../../examples/ish/vera-seta-balanced-ternary-vectors-1.0.0.json", import.meta.url), "utf8"));
const puzzlePack = JSON.parse(readFileSync(new URL("../../examples/ish/vera-seta-foundation-puzzle-pack-1.0.0.json", import.meta.url), "utf8"));

test("all declared three-trit vectors encode and decode exactly", () => {
  assert.equal(vectors.encode_decode_cases.length, 27);
  for (const [value, trits] of vectors.encode_decode_cases) {
    assert.equal(decodeBalancedTernary(trits), value);
    assert.equal(encodeBalancedTernary(value), trits);
  }
});

test("all arithmetic puzzle vectors reconcile row values, sums and answers", () => {
  for (const puzzle of vectors.puzzle_cases) {
    const result = addBalancedTernaryRows(puzzle.rows);
    assert.deepEqual(result.rowValues, puzzle.row_values, puzzle.id);
    assert.equal(result.sum, puzzle.sum, puzzle.id);
    assert.equal(result.answer, puzzle.answer, puzzle.id);
  }
});

test("foundation puzzle pack has eight unique IDs and bounded declared levels", () => {
  assert.equal(puzzlePack.puzzles.length, 8);
  const ids = puzzlePack.puzzles.map(puzzle => puzzle.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const puzzle of puzzlePack.puzzles) {
    assert.ok(puzzlePack.difficulty_levels.includes(puzzle.level));
    assert.equal(typeof puzzle.type, "string");
    assert.ok(puzzle.type.length > 0);
  }
});

test("canonical parsing rejects malformed width and look-alike symbols", () => {
  for (const invalid of ["++", "++++", "++x", "＋＋＋", "−−−", " + +"]) {
    assert.throws(() => parseBalancedTernary(invalid));
  }
});

test("Unicode minus normalization is explicit and opt-in", () => {
  assert.throws(() => parseBalancedTernary("−−−"));
  assert.deepEqual(parseBalancedTernary("−−−", { normalizeUnicodeMinus: true }), [-1, -1, -1]);
});

test("encoding rejects non-integers and values outside the fixed-width range", () => {
  for (const invalid of [1.5, Number.NaN, Number.POSITIVE_INFINITY, "1"]) {
    assert.throws(() => encodeBalancedTernary(invalid));
  }
  assert.throws(() => encodeBalancedTernary(-14), RangeError);
  assert.throws(() => encodeBalancedTernary(14), RangeError);
});

test("row addition rejects empty and non-array inputs", () => {
  assert.throws(() => addBalancedTernaryRows([]));
  assert.throws(() => addBalancedTernaryRows("00+"));
});
