import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const suite = JSON.parse(await readFile(new URL("./vectors/fractions-decimals-ratios-001.json", import.meta.url), "utf8"));

function gcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}
function rational(n, d) {
  if (d === 0n) throw new Error("DIVISION_BY_ZERO");
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}
function decimalFraction(source) {
  if (!/^-?\d+(\.\d+)?$/.test(source)) throw new Error("INVALID_DECIMAL");
  const negative = source.startsWith("-");
  const unsigned = negative ? source.slice(1) : source;
  const [whole, fractional = ""] = unsigned.split(".");
  const denominator = 10n ** BigInt(fractional.length);
  const numerator = BigInt(whole) * denominator + BigInt(fractional || "0");
  return rational(negative ? -numerator : numerator, denominator);
}
function evaluate(v) {
  const a = rational(BigInt(v.a_num ?? 0), BigInt(v.a_den ?? 1));
  const b = rational(BigInt(v.b_num ?? 0), BigInt(v.b_den ?? 1));
  switch (v.skill) {
    case "normalize": return rational(BigInt(v.numerator), BigInt(v.denominator));
    case "add": return rational(a.n * b.d + b.n * a.d, a.d * b.d);
    case "subtract": return rational(a.n * b.d - b.n * a.d, a.d * b.d);
    case "multiply": return rational(a.n * b.n, a.d * b.d);
    case "divide": return rational(a.n * b.d, a.d * b.n);
    case "compare": {
      const delta = a.n * b.d - b.n * a.d;
      return { comparison: delta < 0n ? "less" : delta > 0n ? "greater" : "equal" };
    }
    case "decimal_to_fraction": return decimalFraction(v.decimal);
    case "ratio_reduce": {
      const left = BigInt(v.left), right = BigInt(v.right);
      if (left < 0n || right < 0n || (left === 0n && right === 0n)) throw new Error("INVALID_RATIO");
      const g = gcd(left, right);
      return { left: left / g, right: right / g };
    }
    case "percent_of": return { value: rational(BigInt(v.percent) * BigInt(v.whole), 100n).n / rational(BigInt(v.percent) * BigInt(v.whole), 100n).d };
    case "part_percent": return rational(BigInt(v.part) * 100n, BigInt(v.whole));
    case "divide_by_zero": return rational(a.n * b.d, a.d * b.n);
    default: throw new Error("UNSUPPORTED_SKILL");
  }
}
for (const v of suite.cases) {
  test(v.id + " — " + v.skill, () => {
    if (v.expected_error) {
      assert.throws(() => evaluate(v), new RegExp(v.expected_error));
      return;
    }
    const actual = evaluate(v);
    if (v.skill === "compare") assert.equal(actual.comparison, v.expected);
    else if (v.skill === "ratio_reduce") {
      assert.equal(String(actual.left), v.expected_left);
      assert.equal(String(actual.right), v.expected_right);
    } else if (v.skill === "percent_of") assert.equal(String(actual.value), v.expected);
    else {
      assert.equal(String(actual.n), v.expected_numerator);
      assert.equal(String(actual.d), v.expected_denominator);
    }
  });
}
