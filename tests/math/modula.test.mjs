import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeMod, gcd, addMod, subtractMod, multiplyMod, powerMod,
  modularInverse, solveLinearCongruence,
} from "../../src/math/modula.mjs";

test("MODULA normalizes negative values into canonical non-negative residues", () => {
  assert.equal(normalizeMod(-1n, 7n), 6n);
  assert.equal(normalizeMod(-15n, 7n), 6n);
  assert.equal(normalizeMod(15n, 7n), 1n);
});

test("MODULA addition, subtraction and multiplication are exact", () => {
  assert.equal(addMod(-2n, 5n, 7n), 3n);
  assert.equal(subtractMod(2n, 5n, 7n), 4n);
  assert.equal(multiplyMod(-3n, 5n, 7n), 6n);
});

test("MODULA gcd handles signed and zero operands", () => {
  assert.equal(gcd(-54n, 24n), 6n);
  assert.equal(gcd(0n, 21n), 21n);
  assert.equal(gcd(0n, 0n), 0n);
});

test("MODULA modular exponentiation uses bounded logarithmic iteration", () => {
  assert.equal(powerMod(4n, 13n, 497n), 445n);
  assert.equal(powerMod(-2n, 5n, 13n), 7n);
  assert.equal(powerMod(10n, 0n, 7n), 1n);
});

test("MODULA modular inverse exists only for coprime values", () => {
  assert.equal(modularInverse(3n, 11n), 4n);
  assert.equal(normalizeMod(3n * modularInverse(3n, 11n), 11n), 1n);
  assert.throws(() => modularInverse(6n, 15n), /does not exist/);
});

test("MODULA solves linear congruences and reports unsatisfiable equations", () => {
  assert.deepEqual(solveLinearCongruence(6n, 8n, 14n), { residue: 6n, modulus: 7n });
  assert.equal(solveLinearCongruence(6n, 7n, 14n), null);
  assert.deepEqual(solveLinearCongruence(4n, 2n, 6n), { residue: 2n, modulus: 3n });
});

test("MODULA rejects invalid types, non-positive modulus and negative exponents", () => {
  assert.throws(() => normalizeMod(1, 7n), TypeError);
  assert.throws(() => addMod(1n, 2n, 0n), /positive/);
  assert.throws(() => powerMod(2n, -1n, 7n), /non-negative/);
});
