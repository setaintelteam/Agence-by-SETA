import test from "node:test";
import assert from "node:assert/strict";
import { parseDecimal, formatDecimal } from "../../src/arithmetic/decima.mjs";
import {
  vector, matrix, vectorShape, matrixShape, addVectors, dotProduct,
  scaleVector, transpose, addMatrices, multiplyMatrixVector, multiplyMatrices,
} from "../../src/math/vectra.mjs";

const d = parseDecimal;
const f = formatDecimal;
const values = (xs) => xs.map((x) => f(x));

test("VECTRA vectors and matrices expose stable shapes", () => {
  assert.deepEqual(vectorShape(vector([d("1"), d("2")])), [2]);
  assert.deepEqual(matrixShape(matrix([[d("1"), d("2")], [d("3"), d("4")]])), [2, 2]);
  assert.throws(() => vector([]), /non-empty/);
  assert.throws(() => matrix([[d("1")], [d("2"), d("3")]]), /equal lengths/);
});

test("VECTRA vector addition and dot product are exact DECIMA operations", () => {
  const a = vector([d("1.2"), d("2.3")]);
  const b = vector([d("3.4"), d("4.5")]);
  assert.deepEqual(values(addVectors(a, b)), ["4.6", "6.8"]);
  assert.equal(f(dotProduct(a, b)), "14.43");
});

test("VECTRA scalar multiplication preserves exact decimal scale", () => {
  const result = scaleVector(vector([d("1.5"), d("-2")]), d("0.2"));
  assert.deepEqual(values(result), ["0.30", "-0.4"]);
});

test("VECTRA transpose and matrix addition preserve dimensions", () => {
  const a = matrix([[d("1"), d("2"), d("3")], [d("4"), d("5"), d("6")]]);
  assert.deepEqual(matrixShape(transpose(a)), [3, 2]);
  assert.deepEqual(transpose(a).map(values), [["1", "4"], ["2", "5"], ["3", "6"]]);
  const sum = addMatrices(matrix([[d("1"), d("2")]]), matrix([[d("3"), d("4")]]));
  assert.deepEqual(sum.map(values), [["4", "6"]]);
});

test("VECTRA matrix-vector and matrix-matrix products are shape checked", () => {
  const a = matrix([[d("1"), d("2")], [d("3"), d("4")]]);
  const b = matrix([[d("5"), d("6")], [d("7"), d("8")]]);
  assert.deepEqual(values(multiplyMatrixVector(a, vector([d("2"), d("3")]))), ["8", "18"]);
  assert.deepEqual(multiplyMatrices(a, b).map(values), [["19", "22"], ["43", "50"]]);
  assert.throws(() => multiplyMatrixVector(a, vector([d("1")])), /shape mismatch/);
  assert.throws(() => multiplyMatrices(a, matrix([[d("1"), d("2")]])), /shape mismatch/);
});

test("VECTRA rejects malformed matrix and vector operands", () => {
  assert.throws(() => vectorShape([d("1"), "2"]), /DECIMA values/);
  assert.throws(() => matrixShape([[d("1")], [d("2"), d("3")]]), /rectangular/);
});
