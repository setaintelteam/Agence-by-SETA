import test from "node:test";
import assert from "node:assert/strict";
import {
  TRIKA, trikaNot, trikaAnd, trikaOr, trikaImplies, trikaEqual,
  trikaXor, trikaCanAuthorize, trikaTruthTable,
} from "../../src/logic/trika-k3.mjs";

const F = TRIKA.FALSE;
const U = TRIKA.UNKNOWN;
const T = TRIKA.TRUE;

test("TRIKA negation preserves UNKNOWN and reverses known values", () => {
  assert.deepEqual([trikaNot(F), trikaNot(U), trikaNot(T)], [T, U, F]);
});

test("TRIKA strong Kleene AND has FALSE dominance and requires two TRUE values", () => {
  assert.deepEqual(
    [trikaAnd(F,F), trikaAnd(F,U), trikaAnd(F,T), trikaAnd(U,F), trikaAnd(U,U), trikaAnd(U,T), trikaAnd(T,F), trikaAnd(T,U), trikaAnd(T,T)],
    [F,F,F,F,U,U,F,U,T],
  );
});

test("TRIKA strong Kleene OR has TRUE dominance and requires two FALSE values for FALSE", () => {
  assert.deepEqual(
    [trikaOr(F,F), trikaOr(F,U), trikaOr(F,T), trikaOr(U,F), trikaOr(U,U), trikaOr(U,T), trikaOr(T,F), trikaOr(T,U), trikaOr(T,T)],
    [F,U,T,U,U,T,T,T,T],
  );
});

test("TRIKA implication follows NOT(a) OR b", () => {
  assert.deepEqual(
    [trikaImplies(F,F), trikaImplies(F,U), trikaImplies(F,T), trikaImplies(U,F), trikaImplies(U,U), trikaImplies(U,T), trikaImplies(T,F), trikaImplies(T,U), trikaImplies(T,T)],
    [T,T,T,U,U,T,F,U,T],
  );
});

test("TRIKA equality is UNKNOWN when evidence is unknown", () => {
  assert.deepEqual([trikaEqual(F,F), trikaEqual(F,T), trikaEqual(U,U), trikaEqual(U,T), trikaEqual(T,T)], [T,F,U,U,T]);
});

test("TRIKA XOR propagates indeterminacy under the documented definition", () => {
  assert.deepEqual(
    [trikaXor(F,F), trikaXor(F,U), trikaXor(F,T), trikaXor(U,U), trikaXor(U,T), trikaXor(T,T)],
    [F,U,T,U,U,F],
  );
});

test("TRIKA authorization is fail-closed: only TRUE grants", () => {
  assert.deepEqual([trikaCanAuthorize(F), trikaCanAuthorize(U), trikaCanAuthorize(T)], [false, false, true]);
});

test("TRIKA truth-table generator emits all nine binary combinations", () => {
  assert.equal(trikaTruthTable("AND").length, 9);
  assert.equal(trikaTruthTable("NOT").length, 3);
  assert.throws(() => trikaTruthTable("MAGIC"), TypeError);
});

test("TRIKA rejects values outside its three-value domain", () => {
  assert.throws(() => trikaNot("MAYBE"), TypeError);
  assert.throws(() => trikaAnd(T, null), TypeError);
});
