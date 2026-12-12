import test from "node:test";
import assert from "node:assert/strict";
import { parseBookCommand, runArithmetic } from "../../src/ark-online/command-engine.mjs";

test("parses OPEN command", () => {
  assert.deepEqual(parseBookCommand("OPEN DOG-BOOK-003"), {
    command: "OPEN", target_id: "DOG-BOOK-003"
  });
});

test("parses quoted FIND phrase", () => {
  assert.deepEqual(parseBookCommand('FIND "mobility baseline"'), {
    command: "FIND", query: "mobility baseline"
  });
});

test("parses PULL as a read request", () => {
  assert.deepEqual(parseBookCommand("PULL DOG-OBS-001"), {
    command: "PULL", target_id: "DOG-OBS-001"
  });
});

test("parses PUSH as draft-only", () => {
  assert.deepEqual(parseBookCommand("PUSH observation book_id=DOG-BOOK-001"), {
    command: "PUSH",
    action: "create_draft_only",
    record_type: "observation",
    fields: { book_id: "DOG-BOOK-001" }
  });
});

test("parses COMPARE with exactly two IDs", () => {
  assert.deepEqual(parseBookCommand("COMPARE REC-A REC-B"), {
    command: "COMPARE", left_id: "REC-A", right_id: "REC-B"
  });
});

test("rejects unknown commands", () => {
  assert.throws(() => parseBookCommand("EXECUTE rm -rf"), /Unsupported command/);
});

test("rejects malformed assignments", () => {
  assert.throws(() => parseBookCommand("CALC ADD a=2 b"), /Expected key=value/);
});

test("ADD computes numeric result", () => {
  assert.equal(runArithmetic("ADD", { a: "2", b: "3" }).result, 5);
});

test("DELTA computes current minus baseline", () => {
  assert.equal(runArithmetic("DELTA", { current: "8", baseline: "10" }).result, -2);
});

test("BALANCE checks matching units", () => {
  assert.deepEqual(runArithmetic("BALANCE", {
    start: "100", in: "20", out: "15",
    start_unit: "mL", in_unit: "mL", out_unit: "mL"
  }), {
    operation: "BALANCE", result: 105, unit: "mL",
    status: "calculated_not_biologically_validated"
  });
});

test("BALANCE rejects incompatible units", () => {
  assert.throws(() => runArithmetic("BALANCE", {
    start: "100", in: "20", out: "15",
    start_unit: "mL", in_unit: "L", out_unit: "mL"
  }), /Incompatible/);
});

test("RATE requires positive duration", () => {
  assert.throws(() => runArithmetic("RATE", { change: "2", duration: "0" }), /greater than zero/);
});

test("DIVIDE rejects zero denominator", () => {
  assert.throws(() => runArithmetic("DIVIDE", { a: "2", b: "0" }), /Division by zero/);
});

test("rejects non-finite inputs", () => {
  assert.throws(() => runArithmetic("ADD", { a: "NaN", b: "2" }), /finite number/);
});

test("rejects unsupported arithmetic operations", () => {
  assert.throws(() => runArithmetic("POWER", { a: "2", b: "3" }), /Unsupported/);
});
