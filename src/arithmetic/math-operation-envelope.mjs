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
const CONVERSION_POLICY = new Map([
  ["integer->balanced_ternary", "exact_only"],
  ["balanced_ternary->integer", "exact_only"],
  ["integer->rational", "exact_only"],
  ["decimal->rational", "exact_only"],
  ["integer->decimal", "exact_only"],
  ["rational->decimal", "conditional"],
  ["rational->integer", "conditional"],
  ["decimal->integer", "conditional"],
  ["integer->fixed_point", "conditional"],
  ["decimal->fixed_point", "conditional"],
  ["fixed_point->decimal", "conditional"],
  ["integer->floating_point", "approximation_only"],
  ["balanced_ternary->floating_point", "approximation_only"],
  ["rational->floating_point", "approximation_only"],
  ["decimal->floating_point", "approximation_only"],
  ["fixed_point->floating_point", "approximation_only"],
  ["floating_point->integer", "approximation_only"],
  ["floating_point->balanced_ternary", "approximation_only"],
  ["floating_point->rational", "approximation_only"],
  ["floating_point->decimal", "approximation_only"],
  ["floating_point->fixed_point", "approximation_only"]
]);

export function validateMathOperationRequest(value) {
  const errors = [];
  if (!validateSchema(value)) errors.push(...(validateSchema.errors ?? []).map((e) => `${e.instancePath || "/"} ${e.message}`));
  if (!value || typeof value !== "object") return { valid: false, errors };
  if (value.effect === "pure" && (value.capabilities?.length ?? 0) > 0) errors.push("pure_effect_must_not_request_capabilities");
  if (value.effect !== "pure" && (value.capabilities?.length ?? 0) === 0) errors.push("effect_requires_explicit_capability");
  const hasApproximateConversion = (value.operands ?? []).some((operand) => operand?.conversion?.mode === "explicit_approximation");
  if (EXACT_DOMAINS.has(value.numeric_domain) && value.precision?.mode !== "exact" && !hasApproximateConversion) {
    errors.push("exact_domain_requires_exact_precision_mode_unless_conversion_is_approximate");
  }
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
    const pair = `${operand.domain}->${value.numeric_domain}`;
    const policy = CONVERSION_POLICY.get(pair);
    if (!policy) {
      errors.push(`operand_${index}_conversion_pair_not_supported`);
      continue;
    }
    if (policy === "exact_only" && conversion.mode !== "explicit_exact") {
      errors.push(`operand_${index}_requires_exact_conversion`);
    }
    if (policy === "approximation_only" && conversion.mode !== "explicit_approximation") {
      errors.push(`operand_${index}_requires_explicit_approximation`);
    }
  }
  if ((value.operands ?? []).some((operand) => operand?.conversion?.mode === "explicit_approximation") &&
      value.precision?.mode !== "approximate") {
    errors.push("approximate_conversion_requires_approximate_result_precision");
  }
  if (value.verification?.required === true && value.verification.level === "none") errors.push("required_verification_cannot_be_none");
  if (value.budget && value.budget.max_steps > 1000000) errors.push("step_budget_exceeds_hard_limit");
  return { valid: errors.length === 0, errors };
}

const result = validateMathOperationRequest(fixture);
assert.equal(result.valid, true, result.errors.join("\n"));
console.log("SETA MIR request schema and semantic checks passed.");
