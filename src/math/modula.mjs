function assertBigInt(value, name) {
  if (typeof value !== "bigint") throw new TypeError(`MODULA ${name} must be a bigint`);
}

function assertModulus(modulus) {
  assertBigInt(modulus, "modulus");
  if (modulus <= 0n) throw new RangeError("MODULA modulus must be positive");
}

export function normalizeMod(value, modulus) {
  assertBigInt(value, "value");
  assertModulus(modulus);
  const residue = value % modulus;
  return residue < 0n ? residue + modulus : residue;
}

export function gcd(left, right) {
  assertBigInt(left, "left operand");
  assertBigInt(right, "right operand");
  let a = left < 0n ? -left : left;
  let b = right < 0n ? -right : right;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

export function addMod(left, right, modulus) {
  return normalizeMod(normalizeMod(left, modulus) + normalizeMod(right, modulus), modulus);
}

export function subtractMod(left, right, modulus) {
  return normalizeMod(normalizeMod(left, modulus) - normalizeMod(right, modulus), modulus);
}

export function multiplyMod(left, right, modulus) {
  assertBigInt(left, "left operand");
  assertBigInt(right, "right operand");
  assertModulus(modulus);
  return normalizeMod(left * right, modulus);
}

export function powerMod(base, exponent, modulus) {
  assertBigInt(base, "base");
  assertBigInt(exponent, "exponent");
  assertModulus(modulus);
  if (exponent < 0n) throw new RangeError("MODULA exponent must be non-negative");
  let factor = normalizeMod(base, modulus);
  let power = exponent;
  let result = 1n % modulus;
  while (power > 0n) {
    if (power & 1n) result = (result * factor) % modulus;
    factor = (factor * factor) % modulus;
    power >>= 1n;
  }
  return result;
}

export function modularInverse(value, modulus) {
  assertBigInt(value, "value");
  assertModulus(modulus);
  let oldR = normalizeMod(value, modulus);
  let r = modulus;
  let oldS = 1n;
  let s = 0n;
  while (r !== 0n) {
    const quotient = oldR / r;
    [oldR, r] = [r, oldR - quotient * r];
    [oldS, s] = [s, oldS - quotient * s];
  }
  if (oldR !== 1n) throw new RangeError("MODULA inverse does not exist for this value and modulus");
  return normalizeMod(oldS, modulus);
}

// Solve a*x = b (mod m). Returns the least non-negative residue and
// reduced solution modulus, or null when no solution exists.
export function solveLinearCongruence(a, b, modulus) {
  assertBigInt(a, "coefficient");
  assertBigInt(b, "right-hand side");
  assertModulus(modulus);
  const divisor = gcd(a, modulus);
  if (b % divisor !== 0n) return null;
  const reducedModulus = modulus / divisor;
  if (reducedModulus === 1n) return { residue: 0n, modulus: 1n };
  const reducedA = a / divisor;
  const reducedB = b / divisor;
  const inverse = modularInverse(reducedA, reducedModulus);
  return {
    residue: multiplyMod(inverse, reducedB, reducedModulus),
    modulus: reducedModulus,
  };
}
