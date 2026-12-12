import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { verifyIntegerProofRecord } from "../../scripts/verify-integer-proof-record.mjs";

const fixture = JSON.parse(await readFile(
  new URL("../../examples/arithmetic-proof-record/integer-addition-001.json", import.meta.url),
  "utf8"
));

function withRule(rule, a = "2", b = "3", expected = "5") {
  const record = structuredClone(fixture);
  record.inputs[0].value.integer = a;
  record.inputs[1].value.integer = b;
  record.method.steps[0].rule = rule;
  record.method.steps[0].output = expected;
  record.result.value.integer = expected;
  return record;
}

test("verifies the canonical exact integer addition fixture", () => {
  const result = verifyIntegerProofRecord(fixture);
  assert.equal(result.state, "passed");
  assert.equal(result.computed, "5");
  assert.equal(result.status_change, "none");
});

test("verifies exact integer subtraction", () => {
  assert.equal(verifyIntegerProofRecord(withRule("INTEGER_SUBTRACT", "8", "3", "5")).computed, "5");
});

test("verifies exact integer multiplication", () => {
  assert.equal(verifyIntegerProofRecord(withRule("INTEGER_MULTIPLY", "7", "-6", "-42")).computed, "-42");
});

test("uses BigInt beyond the safe Number integer range", () => {
  const record = withRule("INTEGER_ADD", "900719925474099312345", "5", "900719925474099312350");
  assert.equal(verifyIntegerProofRecord(record).computed, "900719925474099312350");
});

test("rejects an incorrect step output or claimed result", () => {
  const record = withRule("INTEGER_ADD");
  record.result.value.integer = "6";
  assert.equal(verifyIntegerProofRecord(record).code, "ARITHMETIC_MISMATCH");
});

test("rejects unsupported claim kinds", () => {
  const record = structuredClone(fixture);
  record.claim_kind = "empirical_hypothesis";
  assert.equal(verifyIntegerProofRecord(record).code, "UNSUPPORTED_CLAIM_KIND");
});

test("rejects non-exact inputs", () => {
  const record = structuredClone(fixture);
  record.inputs[0].exactness = "measurement";
  assert.equal(verifyIntegerProofRecord(record).code, "UNSUPPORTED_INPUT_VALUE");
});

test("rejects malformed integer strings", () => {
  const record = structuredClone(fixture);
  record.inputs[0].value.integer = "02";
  assert.equal(verifyIntegerProofRecord(record).code, "MALFORMED_INTEGER");
});

test("rejects unit-bearing records until dimensional rules exist", () => {
  const record = structuredClone(fixture);
  record.inputs[0].unit = "kg";
  assert.equal(verifyIntegerProofRecord(record).code, "UNSUPPORTED_UNITS");
});

test("rejects unknown arithmetic rules", () => {
  const record = structuredClone(fixture);
  record.method.steps[0].rule = "INTEGER_POWER";
  assert.equal(verifyIntegerProofRecord(record).code, "UNSUPPORTED_RULE");
});

test("rejects mismatched operand references", () => {
  const record = structuredClone(fixture);
  record.method.steps[0].operands = ["a", "missing"];
  assert.equal(verifyIntegerProofRecord(record).code, "OPERAND_REFERENCE_MISMATCH");
});

test("rejects records with counterexamples", () => {
  const record = structuredClone(fixture);
  record.counterexamples = [{ description: "Contradictory case" }];
  assert.equal(verifyIntegerProofRecord(record).code, "COUNTEREXAMPLE_PRESENT");
});

test("does not promote a draft record to verified", () => {
  const record = structuredClone(fixture);
  record.status = "VERIFIED";
  assert.equal(verifyIntegerProofRecord(record).code, "STATUS_TRANSITION_BLOCKED");
});

test("rejects multi-step derivations outside the supported subset", () => {
  const record = structuredClone(fixture);
  record.method.steps.push(structuredClone(record.method.steps[0]));
  assert.equal(verifyIntegerProofRecord(record).code, "UNSUPPORTED_DERIVATION");
});
