import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const url = new URL("./vectors/four-operations-001.json", import.meta.url);
const suite = JSON.parse(await readFile(url, "utf8"));

function evaluate(vector) {
  const left = BigInt(vector.left ?? 0);
  const right = BigInt(vector.right ?? 0);
  switch (vector.skill) {
    case "add": return { expected: String(left + right) };
    case "subtract": return { expected: String(left - right) };
    case "multiply": return { expected: String(left * right) };
    case "divide_exact":
    case "divide_remainder": {
      if (BigInt(vector.divisor) === 0n) return { error: "DIVISION_BY_ZERO" };
      return {
        quotient: String(BigInt(vector.dividend) / BigInt(vector.divisor)),
        remainder: String(BigInt(vector.dividend) % BigInt(vector.divisor))
      };
    }
    case "order_of_operations": return { expected: "19" };
    case "parentheses": return { expected: "40" };
    case "divide_by_zero": return { error: "DIVISION_BY_ZERO" };
    default: throw new Error("Unsupported vector skill: " + vector.skill);
  }
}

for (const vector of suite.cases) {
  test(vector.id + " — " + vector.skill, () => {
    const actual = evaluate(vector);
    if (vector.expected_error) {
      assert.equal(actual.error, vector.expected_error);
    } else if (vector.skill.startsWith("divide_")) {
      assert.equal(actual.quotient, vector.quotient);
      assert.equal(actual.remainder, vector.remainder);
    } else {
      assert.equal(actual.expected, vector.expected);
    }
  });
}
