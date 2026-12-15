import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import {
  TAM_MAX, TAM_MIN, encodeBalancedTernary, decodeBalancedTernary,
  toTAMWord, fromTAMWord, tamAdd, tamMultiply,
  k3And, k3Or, k3Not, divideInteger
} from "../src/trine/proposed-reference.mjs";
import { evaluateTrineSource, parseTrineExpression } from "../src/trine/expression-parser.mjs";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const fixture = readJson("../examples/trine-trika/conformance-vectors-1.0.0.json");
const schema = readJson("../schemas/trine-trika/conformance-vectors/1.0.0.schema.json");
const validate = new Ajv2020({ allErrors: true, strict: true }).compile(schema);

const digitValue = { "-": -1, "0": 0, "+": 1 };
function decode(text) {
  return [...text].reduce((value, digit) => {
    assert.ok(Object.hasOwn(digitValue, digit), `invalid trit: ${digit}`);
    return value * 3 + digitValue[digit];
  }, 0);
}
function encode(value) {
  if (value === 0) return "0";
  let n = value;
  let out = "";
  while (n !== 0) {
    const rem = ((n % 3) + 3) % 3;
    if (rem === 0) { out = "0" + out; n = Math.trunc(n / 3); }
    else if (rem === 1) { out = "+" + out; n = Math.trunc((n - 1) / 3); }
    else { out = "-" + out; n = Math.trunc((n + 1) / 3); }
  }
  return out;
}

test("TRINE/TRIKA fixture validates against strict Draft 2020-12 schema", () => {
  assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
});

test("balanced-ternary encode/decode round-trips a broad signed range", () => {
  for (let value = -10000; value <= 10000; value += 1) {
    const encoded = encode(value);
    assert.equal(decode(encoded), value, String(value));
    assert.equal(encoded === "0" || !encoded.startsWith("0"), true, String(value));
  }
});

test("balanced-ternary vectors match their declared integer values", () => {
  for (const vector of fixture.balanced_ternary.filter((item) => Number.isInteger(item.expected_integer))) {
    assert.equal(decode(vector.input), vector.expected_integer, vector.id);
  }
});

test("invalid lexical vectors are rejected by the reference decoder", () => {
  const vector = fixture.balanced_ternary.find((item) => item.expected === "REJECT_LEXICAL");
  assert.ok(vector);
  assert.throws(() => decode(vector.input), /invalid trit/);
});

test("27-trit TAM signed range is symmetric and exact", () => {
  const maximum = (3n ** 27n - 1n) / 2n;
  const minimum = -maximum;
  assert.equal(maximum, 3812798742493n);
  assert.equal(minimum, -3812798742493n);
  assert.equal(encode(Number(maximum)).length <= 27, true);
  assert.equal(encode(Number(minimum)).length <= 27, true);
  assert.equal(encode(Number(maximum + 1n)).length, 28);
  assert.equal(encode(Number(minimum - 1n)).length, 28);
});

test("Kleene K3 truth tables are complete and preserve UNKNOWN", () => {
  const values = ["FALSE", "UNKNOWN", "TRUE"];
  for (const operator of ["and", "or"]) {
    for (const left of values) {
      assert.deepEqual(Object.keys(fixture.kleene_k3[operator][left]).sort(), [...values].sort());
      for (const right of values) {
        assert.ok(values.includes(fixture.kleene_k3[operator][left][right]));
      }
    }
  }
  assert.deepEqual(fixture.kleene_k3.not, { FALSE: "TRUE", UNKNOWN: "UNKNOWN", TRUE: "FALSE" });
  assert.equal(fixture.kleene_k3.and.TRUE.UNKNOWN, "UNKNOWN");
  assert.notEqual(fixture.kleene_k3.and.TRUE.UNKNOWN, "FALSE");
});

test("fixture continues to distinguish design vectors from compiler/runtime proof", () => {
  assert.equal(fixture.status, "design_vectors_not_runtime_verified");
  assert.equal(fixture.trine_tam.status, "semantics_incomplete");
  assert.equal(fixture.trika.status, "semantics_incomplete");
});

test("TRINE/TRIKA schema rejects malformed structure and invalid TAM declarations", () => {
  assert.equal(validate({ ...fixture, unexpected_field: true }), false);
  assert.equal(validate({ ...fixture, trine_tam: { ...fixture.trine_tam, word_width_trits: 26 } }), false);
  assert.equal(validate({ ...fixture, trika: { ...fixture.trika, required_unresolved_decisions: ["ownership", "ownership"] } }), false);
});

test("each balanced-ternary vector has exactly one expected-result form", () => {
  for (const vector of fixture.balanced_ternary) {
    assert.equal(Number.isInteger(vector.expected_integer) !== (vector.expected === "REJECT_LEXICAL"), true, vector.id);
  }
});

test("experimental TRINE module round-trips signed integers using bigint", () => {
  for (let value = -10000n; value <= 10000n; value += 1n) {
    assert.equal(decodeBalancedTernary(encodeBalancedTernary(value)), value);
  }
  assert.equal(encodeBalancedTernary(0n), "0");
  assert.throws(() => decodeBalancedTernary("00"), /leading zero/);
  assert.throws(() => decodeBalancedTernary("x"), /invalid/);
  assert.throws(() => encodeBalancedTernary(1), /bigint/);
});

test("experimental TRINE TAM words enforce exact 27-trit signed range", () => {
  assert.equal(TAM_MAX, 3812798742493n);
  assert.equal(TAM_MIN, -3812798742493n);
  assert.equal(fromTAMWord(toTAMWord(TAM_MAX)), TAM_MAX);
  assert.equal(fromTAMWord(toTAMWord(TAM_MIN)), TAM_MIN);
  assert.equal(toTAMWord(0n).length, 27);
  assert.throws(() => toTAMWord(TAM_MAX + 1n), /overflow/);
  assert.throws(() => toTAMWord(TAM_MIN - 1n), /overflow/);
  assert.throws(() => fromTAMWord("0"), /exactly 27/);
  assert.throws(() => tamAdd(toTAMWord(TAM_MAX), toTAMWord(1n)), /overflow/);
  assert.equal(fromTAMWord(tamAdd(toTAMWord(4n), toTAMWord(-7n))), -3n);
  assert.equal(fromTAMWord(tamMultiply(toTAMWord(-6n), toTAMWord(7n))), -42n);
});

test("experimental TRINE K3 operations match every declared truth-table cell", () => {
  const values = ["FALSE", "UNKNOWN", "TRUE"];
  for (const left of values) {
    assert.equal(k3Not(left), fixture.kleene_k3.not[left]);
    for (const right of values) {
      assert.equal(k3And(left, right), fixture.kleene_k3.and[left][right]);
      assert.equal(k3Or(left, right), fixture.kleene_k3.or[left][right]);
    }
  }
  assert.throws(() => k3And("TRUE", "MAYBE"), /K3 value/);
});

test("experimental TRINE division proposal is deterministic for signed operands", () => {
  assert.deepEqual(divideInteger(-7n, 3n), { quotient: -2n, remainder: -1n });
  assert.deepEqual(divideInteger(7n, -3n), { quotient: -2n, remainder: 1n });
  assert.deepEqual(divideInteger(-7n, -3n), { quotient: 2n, remainder: -1n });
  assert.throws(() => divideInteger(1n, 0n), /division by zero/);
});

test("experimental TRINE expression parser respects precedence and parentheses", () => {
  assert.equal(evaluateTrineSource('bt"+-" + bt"-+" * bt"+"'), 0n);
  assert.equal(evaluateTrineSource('(bt"+-" + bt"-+") * bt"+"'), 0n);
  assert.equal(evaluateTrineSource('-bt"+-" + bt"+"'), -1n);
  assert.equal(evaluateTrineSource('bt"+-" / bt"-"'), -2n);
});

test("experimental TRINE expression parser rejects malformed and trailing input", () => {
  assert.throws(() => parseTrineExpression('bt"00"'), /leading zero/);
  assert.throws(() => parseTrineExpression('bt"+-'), /unterminated/);
  assert.throws(() => parseTrineExpression('bt"+" bt"-"'), /expected eof/);
  assert.throws(() => parseTrineExpression('bt"x"'), /invalid balanced-ternary/);
  assert.throws(() => evaluateTrineSource('bt"+" / bt"0"'), /division by zero/);
});
