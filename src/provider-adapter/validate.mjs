import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync(new URL("../../schemas/provider-adapter/1.0.0.schema.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validateContract = ajv.compile(schema);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function schemaErrors(value) {
  if (validateContract(value)) return [];
  return (validateContract.errors ?? []).map((error) => ({
    code: "SCHEMA_VALIDATION_FAILED",
    path: error.instancePath,
    message: error.message ?? "Contract schema validation failed."
  }));
}

export function validateProviderAdapterDescriptor(descriptor) {
  if (!isRecord(descriptor) || descriptor.kind !== "adapter_descriptor") {
    return { valid: false, errors: [{ code: "DESCRIPTOR_REQUIRED" }] };
  }
  const errors = schemaErrors(descriptor);
  return { valid: errors.length === 0, errors };
}

export function validateProviderAdapterContract(value) {
  const errors = schemaErrors(value);
  return { valid: errors.length === 0, errors };
}

export function preflightProviderAdapterInvocation({ descriptor, invocation, now = Date.now() }) {
  const errors = [];
  const descriptorErrors = schemaErrors(descriptor);
  if (descriptorErrors.length) errors.push({ code: "DESCRIPTOR_INVALID", details: descriptorErrors });
  const invocationErrors = schemaErrors(invocation);
  if (invocationErrors.length) errors.push({ code: "INVOCATION_INVALID", details: invocationErrors });
  if (errors.length) return { allowed: false, errors };

  if (descriptor.kind !== "adapter_descriptor") errors.push({ code: "DESCRIPTOR_REQUIRED" });
  if (invocation.kind !== "adapter_invocation") errors.push({ code: "INVOCATION_REQUIRED" });
  if (invocation.adapter_id !== descriptor.adapter_id) errors.push({ code: "ADAPTER_ID_MISMATCH" });
  if (invocation.adapter_version !== descriptor.adapter_version) errors.push({ code: "ADAPTER_VERSION_MISMATCH" });
  if (!descriptor.supported_operations.includes(invocation.operation)) errors.push({ code: "OPERATION_UNSUPPORTED" });
  if (!descriptor.supported_modes.includes(invocation.mode)) errors.push({ code: "MODE_UNSUPPORTED" });

  const granted = new Set(invocation.granted_capabilities);
  for (const capability of descriptor.required_capabilities) {
    if (!granted.has(capability)) errors.push({ code: "CAPABILITY_DENIED", capability });
  }
  if (descriptor.idempotency.required && !invocation.idempotency_key) {
    errors.push({ code: "IDEMPOTENCY_KEY_REQUIRED" });
  }
  if (Date.parse(invocation.deadline) <= now) errors.push({ code: "DEADLINE_EXCEEDED" });

  return { allowed: errors.length === 0, errors };
}

export function validateProviderAdapterResult({ descriptor, invocation, result }) {
  const errors = schemaErrors(result);
  if (errors.length) return { valid: false, errors };
  if (result.kind !== "adapter_result") errors.push({ code: "RESULT_REQUIRED" });
  if (result.task_id !== invocation.task_id) errors.push({ code: "RESULT_TASK_MISMATCH" });
  if (result.adapter_id !== descriptor.adapter_id) errors.push({ code: "RESULT_ADAPTER_MISMATCH" });
  if (result.adapter_version !== descriptor.adapter_version) errors.push({ code: "RESULT_VERSION_MISMATCH" });
  if (result.mode_used !== invocation.mode) errors.push({ code: "RESULT_MODE_MISMATCH" });
  if (Date.parse(result.completed_at) < Date.parse(result.started_at)) errors.push({ code: "RESULT_TIME_ORDER_INVALID" });
  if (result.outcome === "succeeded" && ((result.error !== null && result.error !== undefined) || !isRecord(result.output))) {
    errors.push({ code: "SUCCESS_RESULT_SHAPE_INVALID" });
  }
  if (result.outcome === "outcome_unknown" && result.retryable) {
    errors.push({ code: "UNKNOWN_OUTCOME_MUST_NOT_AUTO_RETRY" });
  }
  return { valid: errors.length === 0, errors };
}

export function runProviderAdapterConformance({ descriptor, invocation, result, now = Date.now() }) {
  const preflight = preflightProviderAdapterInvocation({ descriptor, invocation, now });
  if (!preflight.allowed) return { passed: false, preflight, result: null };
  const resultCheck = validateProviderAdapterResult({ descriptor, invocation, result });
  return { passed: resultCheck.valid, preflight, result: resultCheck };
}
