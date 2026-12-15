import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync(new URL("../../schemas/math-operation-request/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../../examples/math-operation-request/add-large-integer-synthetic-1.0.0.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validateSchema = ajv.compile(schema);
const EXACT_DOMAINS = new Set(["integer", "balanced_ternary", "rational", "decimal", "fixed_point", "modular"]);

export function validateMathOperationRequest(value) {
  const errors = [];
  if (!validateSchema(value)) errors.push(...(validateSchema.errors ?? []).map((e) => `${e.instancePath || "/"} ${e.message}`));
  if (!value || typeof value !== "object") return { valid: false, errors };
  if (value.effect === "pure" && (value.capabilities?.length ?? 0) > 0) errors.push("pure_effect_must_not_request_capabilities");
  if (value.effect !== "pure" && (value.capabilities?.length ?? 0) === 0) errors.push("effect_requires_explicit_capability");
  if (EXACT_DOMAINS.has(value.numeric_domain) && value.precision?.mode !== "exact") errors.push("exact_domain_requires_exact_precision_mode");
  for (const [index, operand] of (value.operands ?? []).entries()) {
    if (!operand || typeof operand !== "object") continue;
    if (operand.domain === value.numeric_domain) {
      if (operand.conversion) errors.push(`operand_${index}_unnecessary_or_invalid_conversion`);
      continue;
    }
    const conversion = operand.conversion;
    if (!conversion || conversion.from_domain !== operand.domain || conversion.to_domain !== value.numeric_domain) {
      errors.push(`operand_${index}_requires_explicit_domain_conversion`);
      continue;
    }
    const approximate = !EXACT_DOMAINS.has(operand.domain) || !EXACT_DOMAINS.has(value.numeric_domain);
    if (approximate && conversion.mode !== "explicit_approximation") errors.push(`operand_${index}_approximation_requires_explicit_approval`);
    if (!approximate && conversion.mode !== "explicit_exact") errors.push(`operand_${index}_exact_conversion_mode_invalid`);
  }
  if (value.verification?.required === true && value.verification.level === "none") errors.push("required_verification_cannot_be_none");
  if (value.budget && value.budget.max_steps > 1000000) errors.push("step_budget_exceeds_hard_limit");
  return { valid: errors.length === 0, errors };
}

const result = validateMathOperationRequest(fixture);
assert.equal(result.valid, true, result.errors.join("\n"));
console.log("SETA MIR request schema and semantic checks passed.");
