import { readFile } from "node:fs/promises";

/**
 * Verify one deliberately narrow proof-record subset.
 * Supported: exact, unitless integer binary identities (ADD, SUBTRACT, MULTIPLY).
 * This checks internal arithmetic consistency only; it does not validate premises,
 * authorship, empirical truth, units, or independent review.
 */
export function verifyIntegerProofRecord(record) {
  const reject = (code, message) => ({ state: "rejected", code, message });

  if (!record || typeof record !== "object" || Array.isArray(record)) {
    return reject("INVALID_RECORD", "Record must be a JSON object.");
  }
  if (record.schema_version !== "1.0.0") {
    return reject("UNSUPPORTED_SCHEMA", "Only proof-record schema 1.0.0 is supported.");
  }
  if (record.claim_kind !== "arithmetic_identity") {
    return reject("UNSUPPORTED_CLAIM_KIND", "Only arithmetic_identity claims are supported.");
  }
  if (!Array.isArray(record.inputs) || record.inputs.length !== 2) {
    return reject("UNSUPPORTED_INPUT_COUNT", "Exactly two inputs are required.");
  }
  if (record.status !== "DRAFT") {
    return reject("STATUS_TRANSITION_BLOCKED", "The checker does not change or certify record status.");
  }
  if (record.result?.exactness !== "exact" || record.result?.value?.kind !== "integer") {
    return reject("NON_EXACT_RESULT", "An exact integer result is required.");
  }
  if (!Array.isArray(record.method?.steps) || record.method.steps.length !== 1) {
    return reject("UNSUPPORTED_DERIVATION", "Exactly one derivation step is supported.");
  }
  const [left, right] = record.inputs;
  const ids = [left?.input_id, right?.input_id];
  if (ids.some((id) => typeof id !== "string" || !id) || ids[0] === ids[1]) {
    return reject("INVALID_INPUT_IDS", "Input identifiers must be non-empty and unique.");
  }
  for (const input of [left, right]) {
    if (input.exactness !== "exact" || input.value?.kind !== "integer") {
      return reject("UNSUPPORTED_INPUT_VALUE", "Inputs must be exact integers.");
    }
    if (input.unit !== undefined || input.dimension !== undefined) {
      return reject("UNSUPPORTED_UNITS", "This verifier does not interpret units or dimensions.");
    }
    if (typeof input.value.integer !== "string" || !/^-?(0|[1-9][0-9]*)$/.test(input.value.integer)) {
      return reject("MALFORMED_INTEGER", "Integer values must be canonical base-10 strings.");
    }
  }

  const step = record.method.steps[0];
  const allowed = new Set(["INTEGER_ADD", "INTEGER_SUBTRACT", "INTEGER_MULTIPLY"]);
  if (!allowed.has(step?.rule)) {
    return reject("UNSUPPORTED_RULE", "Only INTEGER_ADD, INTEGER_SUBTRACT, and INTEGER_MULTIPLY are supported.");
  }
  if (!Array.isArray(step.operands) || step.operands.length !== 2 ||
      step.operands[0] !== ids[0] || step.operands[1] !== ids[1]) {
    return reject("OPERAND_REFERENCE_MISMATCH", "The single step must reference the two inputs in order.");
  }
  if (typeof step.output !== "string" || !/^-?(0|[1-9][0-9]*)$/.test(step.output)) {
    return reject("MALFORMED_STEP_OUTPUT", "Step output must be a canonical integer string.");
  }
  if (typeof record.result.value.integer !== "string" ||
      !/^-?(0|[1-9][0-9]*)$/.test(record.result.value.integer)) {
    return reject("MALFORMED_RESULT", "Result must be a canonical integer string.");
  }
  if (Array.isArray(record.counterexamples) && record.counterexamples.length > 0) {
    return reject("COUNTEREXAMPLE_PRESENT", "A record containing counterexamples cannot pass this verifier.");
  }

  const a = BigInt(left.value.integer);
  const b = BigInt(right.value.integer);
  let computed;
  if (step.rule === "INTEGER_ADD") computed = a + b;
  if (step.rule === "INTEGER_SUBTRACT") computed = a - b;
  if (step.rule === "INTEGER_MULTIPLY") computed = a * b;
  const actual = String(computed);

  if (step.output !== actual || record.result.value.integer !== actual) {
    return {
      state: "failed",
      code: "ARITHMETIC_MISMATCH",
      expected: actual,
      step_output: step.output,
      result_value: record.result.value.integer
    };
  }
  return {
    state: "passed",
    scope: "exact unitless integer binary identity",
    rule: step.rule,
    computed: actual,
    status_change: "none",
    limitations: [
      "Does not validate whether input premises are true.",
      "Does not establish empirical, biological, legal, or real-world truth.",
      "Does not verify units, dimensions, provenance, authorship, or independent review."
    ]
  };
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: node scripts/verify-integer-proof-record.mjs <record.json>");
    process.exit(2);
  }
  try {
    const record = JSON.parse(await readFile(file, "utf8"));
    const result = verifyIntegerProofRecord(record);
    console.log(JSON.stringify(result, null, 2));
    if (result.state !== "passed") process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
