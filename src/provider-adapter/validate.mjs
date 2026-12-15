import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync(new URL("../../schemas/provider-adapter/1.0.0.schema.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validateContract = ajv.compile(schema);
const inputSchema = JSON.parse(readFileSync(new URL("../../schemas/provider-adapter/reference-lookup-input/1.0.0.schema.json", import.meta.url), "utf8"));
const outputSchema = JSON.parse(readFileSync(new URL("../../schemas/provider-adapter/reference-lookup-output/1.0.0.schema.json", import.meta.url), "utf8"));
const validateReferenceInputSchema = ajv.compile(inputSchema);
const validateReferenceOutputSchema = ajv.compile(outputSchema);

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

export function validateReferenceLookupInput(value) {
  const valid = validateReferenceInputSchema(value);
  return { valid: Boolean(valid), errors: valid ? [] : (validateReferenceInputSchema.errors ?? []).map((e) => ({ path: e.instancePath, message: e.message ?? "Invalid reference input." })) };
}

export function validateReferenceLookupOutput(value) {
  const valid = validateReferenceOutputSchema(value);
  return { valid: Boolean(valid), errors: valid ? [] : (validateReferenceOutputSchema.errors ?? []).map((e) => ({ path: e.instancePath, message: e.message ?? "Invalid reference output." })) };
}

export function validateProviderAdapterContract(value) {
  const errors = schemaErrors(value);
  return { valid: errors.length === 0, errors };
}

export function validateProviderAdapterDescriptor(descriptor) {
  const errors = schemaErrors(descriptor);
  if (errors.length) return { valid: false, errors };
  if (descriptor.kind !== "adapter_descriptor") errors.push({ code: "DESCRIPTOR_REQUIRED" });
  if (!descriptor.supported_modes.includes("simulation")) errors.push({ code: "SIMULATION_MODE_REQUIRED" });
  if (descriptor.side_effect_class !== "read_only" &&
      (!descriptor.idempotency.required || descriptor.idempotency.scope === "none")) {
    errors.push({ code: "WRITE_ADAPTER_REQUIRES_SCOPED_IDEMPOTENCY" });
  }
  return { valid: errors.length === 0, errors };
}

export function preflightProviderAdapterInvocation({ descriptor, invocation, now = Date.now() }) {
  const errors = [];
  const descriptorCheck = validateProviderAdapterDescriptor(descriptor);
  if (!descriptorCheck.valid) errors.push({ code: "DESCRIPTOR_INVALID", details: descriptorCheck.errors });
  const invocationErrors = schemaErrors(invocation);
  if (invocationErrors.length) errors.push({ code: "INVOCATION_INVALID", details: invocationErrors });
  if (errors.length) return { allowed: false, errors };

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
  if (result.outcome === "succeeded" &&
      ((result.error !== null && result.error !== undefined) || !isRecord(result.output))) {
    errors.push({ code: "SUCCESS_RESULT_SHAPE_INVALID" });
  }
  if (result.outcome === "outcome_unknown" && result.retryable) {
    errors.push({ code: "UNKNOWN_OUTCOME_MUST_NOT_AUTO_RETRY" });
  }
  if (descriptor.idempotency.required && result.idempotency_disposition === "not_applicable") {
    errors.push({ code: "IDEMPOTENCY_DISPOSITION_REQUIRED" });
  }
  if (!descriptor.idempotency.required && result.idempotency_disposition !== "not_applicable") {
    errors.push({ code: "IDEMPOTENCY_DISPOSITION_UNEXPECTED" });
  }
  if (result.outcome === "outcome_unknown" && result.idempotency_disposition !== "unknown") {
    errors.push({ code: "UNKNOWN_OUTCOME_REQUIRES_UNKNOWN_IDEMPOTENCY_STATE" });
  }
  return { valid: errors.length === 0, errors };
}

export function classifyProviderAdapterReplay({ descriptor, idempotencyKey, priorIdempotencyKey, priorOutcome }) {
  if (!descriptor.idempotency.required) return { action: "execute", reason: "idempotency_not_required" };
  if (!idempotencyKey) return { action: "reject", reason: "idempotency_key_required" };
  if (priorIdempotencyKey === undefined || priorIdempotencyKey === null) {
    return { action: "execute", reason: "no_prior_record" };
  }
  if (priorIdempotencyKey !== idempotencyKey) return { action: "reject", reason: "idempotency_key_conflict" };
  if (!["succeeded", "failed", "partial", "cancelled", "rejected", "timed_out", "outcome_unknown"].includes(priorOutcome)) {
    return { action: "reject", reason: "prior_outcome_invalid" };
  }
  if (priorOutcome === "outcome_unknown" || priorOutcome === "partial" || priorOutcome === "timed_out") {
    return { action: "reconcile", reason: "prior_outcome_ambiguous" };
  }
  return { action: "reuse_prior_result", reason: "duplicate_invocation" };
}

export function redactProviderAdapterDiagnostics(value, secrets) {
  const needles = [...new Set((secrets ?? []).filter((secret) => typeof secret === "string" && secret.length > 0))]
    .sort((left, right) => right.length - left.length);
  if (typeof value === "string") {
    return needles.reduce((text, secret) => text.split(secret).join("[REDACTED]"), value);
  }
  if (Array.isArray(value)) return value.map((item) => redactProviderAdapterDiagnostics(item, needles));
  if (isRecord(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) =>
      [key, redactProviderAdapterDiagnostics(item, needles)]));
  }
  return value;
}

export function classifyProviderAdapterCancellation({ descriptor, cancellationRequested = true }) {
  if (!cancellationRequested) return { action: "none", reason: "not_requested" };
  const descriptorCheck = validateProviderAdapterDescriptor(descriptor);
  if (!descriptorCheck.valid) {
    return { action: "reject", reason: "descriptor_invalid", errors: descriptorCheck.errors };
  }
  if (!descriptor.cancellation) return { action: "reject", reason: "cancellation_unsupported" };
  return {
    action: "request_cooperative_cancellation",
    reason: "descriptor_supports_cancellation",
    acknowledgement_required: true
  };
}

export function runProviderAdapterConformance({ descriptor, invocation, result, now = Date.now() }) {
  const preflight = preflightProviderAdapterInvocation({ descriptor, invocation, now });
  if (!preflight.allowed) return { passed: false, preflight, result: null };
  const resultCheck = validateProviderAdapterResult({ descriptor, invocation, result });
  return { passed: resultCheck.valid, preflight, result: resultCheck };
}
