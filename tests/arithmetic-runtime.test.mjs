import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runWorksheet, validateWorksheet } from "../src/books/arithmetic-runtime.mjs";

const worksheet = JSON.parse(readFileSync(new URL("../examples/arithmetic-worksheets/engagement-rate-1.0.0.json", import.meta.url), "utf8"));

test("validates the example worksheet", () => {
  assert.equal(validateWorksheet(worksheet).valid, true);
});

test("calculates engagement rate deterministically", () => {
  const result = runWorksheet(worksheet, { impressions: 1000, reactions: 80, comments: 10, shares: 10 });
  assert.equal(result.value, 10);
  assert.equal(result.status, "computed_offline");
  assert.equal(result.deterministic, true);
});

test("rounds output to declared precision", () => {
  const result = runWorksheet(worksheet, { impressions: 300, reactions: 1, comments: 0, shares: 0 });
  assert.equal(result.value, 0.33);
});

test("rejects missing inputs", () => {
  assert.throws(() => runWorksheet(worksheet, { impressions: 100, reactions: 2, comments: 1 }), /must be a finite number/);
});

test("rejects unknown inputs", () => {
  assert.throws(() => runWorksheet(worksheet, { impressions: 100, reactions: 2, comments: 1, shares: 0, secret: 9 }), /Undeclared input/);
});

test("enforces input bounds", () => {
  assert.throws(() => runWorksheet(worksheet, { impressions: 0, reactions: 2, comments: 1, shares: 0 }), /below its minimum/);
});

test("rejects non-finite values", () => {
  assert.throws(() => runWorksheet(worksheet, { impressions: Infinity, reactions: 2, comments: 1, shares: 0 }), /finite number/);
});

test("rejects division by zero", () => {
  const divide = { ...worksheet, expression: { op: "divide", args: [{ value: 1 }, { value: 0 }] } };
  assert.throws(() => runWorksheet(divide, { impressions: 10, reactions: 1, comments: 0, shares: 0 }), (error) => error.code === "DIVISION_BY_ZERO");
});

test("rejects undeclared expression references", () => {
  const invalid = { ...worksheet, expression: { input: "not_declared" } };
  assert.throws(() => validateWorksheet(invalid), /Unknown input reference/);
});

test("rejects executable or unknown expression operators", () => {
  const invalid = { ...worksheet, expression: { op: "eval", args: [{ value: 1 }, { value: 2 }] } };
  assert.throws(() => validateWorksheet(invalid), /Unsupported operation/);
});

test("rejects duplicate input names", () => {
  const invalid = { ...worksheet, inputs: [...worksheet.inputs, worksheet.inputs[0]] };
  assert.throws(() => validateWorksheet(invalid), /unique valid identifiers/);
});

test("rejects expressions beyond resource limits", () => {
  let expression = { input: "impressions" };
  for (let i = 0; i < 35; i += 1) expression = { op: "add", args: [expression, { value: 1 }] };
  assert.throws(() => validateWorksheet({ ...worksheet, expression }), /maximum depth/);
});
