import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const url = new URL("./vectors/four-operations-001.json", import.meta.url);
const suite = JSON.parse(await readFile(url, "utf8"));

function evaluateExpression(source) {
  const tokens = source.match(/\d+|[()+*/-]/g) ?? [];
  if (tokens.join("") !== source.replace(/\s+/g, "")) {
    throw new Error("Invalid expression token");
  }
  let position = 0;
  const primary = () => {
    const token = tokens[position++];
    if (token === "(") {
      const value = expression();
      if (tokens[position++] !== ")") throw new Error("Missing closing parenthesis");
      return value;
    }
    if (!token || !/^\d+$/.test(token)) throw new Error("Expected integer");
    return BigInt(token);
  };
  const product = () => {
    let value = primary();
    while (tokens[position] === "*" || tokens[position] === "/") {
      const op = tokens[position++];
      const right = primary();
      if (op === "/" && right === 0n) throw new Error("DIVISION_BY_ZERO");
      value = op === "*" ? value * right : value / right;
    }
    return value;
  };
  const expression = () => {
    let value = product();
    while (tokens[position] === "+" || tokens[position] === "-") {
      const op = tokens[position++];
      const right = product();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  };
  const result = expression();
  if (position !== tokens.length) throw new Error("Unexpected token");
  return result;
}

function evaluate(vector) {
  const left = BigInt(vector.left ?? 0);
  const right = BigInt(vector.right ?? 0);
  switch (vector.skill) {
    case "add": return { expected: String(left + right) };
    case "subtract": return { expected: String(left - right) };
    case "multiply": return { expected: String(left * right) };
    case "divide_exact":
    case "divide_remainder": {
      const divisor = BigInt(vector.divisor);
      if (divisor === 0n) return { error: "DIVISION_BY_ZERO" };
      return {
        quotient: String(BigInt(vector.dividend) / divisor),
        remainder: String(BigInt(vector.dividend) % divisor)
      };
    }
    case "order_of_operations":
    case "parentheses":
      return { expected: String(evaluateExpression(vector.expression)) };
    case "divide_by_zero":
      try {
        evaluateExpression(vector.dividend + "/" + vector.divisor);
        return { error: null };
      } catch (error) {
        return { error: error.message };
      }
    default:
      throw new Error("Unsupported vector skill: " + vector.skill);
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
