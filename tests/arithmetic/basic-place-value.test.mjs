import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const vectorUrl = new URL("./vectors/basic-place-value-001.json", import.meta.url);
const suite = JSON.parse(await readFile(vectorUrl, "utf8"));

function expandedDigits(value) {
  return [...value].map((digit, index, digits) =>
    String(Number(digit) * 10 ** (digits.length - index - 1))
  );
}

for (const vector of suite.cases) {
  test(vector.id + " — " + vector.skill, () => {
    let actual;
    switch (vector.skill) {
      case "expand":
      case "placeholder_zero": {
        actual = expandedDigits(vector.input);
        assert.deepEqual(actual, vector.expected);
        assert.equal(String(actual.reduce((sum, part) => sum + Number(part), 0)), vector.expected_sum);
        break;
      }
      case "digit_place_value": {
        const index = vector.input.indexOf(vector.digit);
        actual = String(Number(vector.digit) * 10 ** (vector.input.length - index - 1));
        assert.equal(actual, vector.expected);
        break;
      }
      case "compare": {
        actual = vector.operator === "<"
          ? Number(vector.left) < Number(vector.right)
          : vector.operator === ">"
            ? Number(vector.left) > Number(vector.right)
            : Number(vector.left) === Number(vector.right);
        assert.equal(actual, vector.expected);
        break;
      }
      case "round": {
        const place = vector.place === "tens" ? 10 : vector.place === "hundreds" ? 100 : null;
        assert.ok(place, "Unsupported rounding place in vector");
        actual = String(Math.floor(Number(vector.input) / place + 0.5) * place);
        assert.equal(actual, vector.expected);
        break;
      }
      case "successor": {
        actual = String(Number(vector.input) + 1);
        assert.equal(actual, vector.expected);
        break;
      }
      default:
        assert.fail("Unknown arithmetic skill: " + vector.skill);
    }
  });
}
