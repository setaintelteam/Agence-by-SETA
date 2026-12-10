import { normalizeExecutionClassification, assertExecutionClassMatch } from "../execution/classification.mjs";

const SECRET_KEY = /(secret|password|token|api[_-]?key|authorization|credential)/i;

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function containsSecretKey(value) {
  if (Array.isArray(value)) return value.some(containsSecretKey);
  if (!isObject(value)) return false;
  return Object.entries(value).some(([key, nested]) => SECRET_KEY.test(key) || containsSecretKey(nested));
}

export const READ_ONLY_REFERENCE_DESCRIPTOR = Object.freeze({
  adapter_id: "agence.reference.read-only",
  adapter_version: "1.1.0",
  provider_id: "local-fixture",
  supported_operations: ["fixture.record.read"],
  required_capabilities: ["fixture.record.read"],
  supported_modes: ["simulation", "test"],
  execution_classification: Object.freeze({ classification_version: "1.0.0", execution_class: "simulation" }),
  input_schema: "agence.reference.read-only.input/1.1.0",
  output_schema: "agence.reference.read-only.output/1.1.0",
  side_effect_class: "read_only",
  idempotency: { declared: true, key_scope: "invocation", duplicate_behavior: "same_result" },
  timeout_ms: 1000,
  cancellation: "not_applicable_local_fixture",
  error_taxonomy: ["MODE_UNSUPPORTED", "OPERATION_UNSUPPORTED", "CAPABILITY_DENIED", "INPUT_INVALID", "DEADLINE_EXCEEDED", "EXECUTION_CLASS_MISMATCH"]
});

export function classifyAdapterFailure(code) {
  const retryable = new Set(["RATE_LIMITED", "PROVIDER_UNAVAILABLE"]);
  return { code, retryable: retryable.has(code) };
}

export function createReadOnlyReferenceAdapter({ records = {} } = {}) {
  if (!isObject(records) || containsSecretKey(records)) {
    throw new TypeError("records must be a plain fixture object without secret-like fields");
  }

  return Object.freeze({
    descriptor: READ_ONLY_REFERENCE_DESCRIPTOR,
    async invoke(invocation) {
      const rejected = (code) => ({
        task_id: invocation?.task_id ?? null,
        adapter_id: READ_ONLY_REFERENCE_DESCRIPTOR.adapter_id,
        adapter_version: READ_ONLY_REFERENCE_DESCRIPTOR.adapter_version,
        outcome: "rejected",
        execution_mode: invocation?.mode ?? null,
        execution_classification: normalizeExecutionClassification(invocation?.execution_classification).classification,
        error: classifyAdapterFailure(code),
        retryable: false
      });

      if (!isObject(invocation) || typeof invocation.task_id !== "string" ||
          typeof invocation.operation_id !== "string" || typeof invocation.mode !== "string") {
        return rejected("INPUT_INVALID");
      }
      if (!READ_ONLY_REFERENCE_DESCRIPTOR.supported_modes.includes(invocation.mode)) return rejected("MODE_UNSUPPORTED");
      if (!READ_ONLY_REFERENCE_DESCRIPTOR.supported_operations.includes(invocation.operation_id)) return rejected("OPERATION_UNSUPPORTED");
      if (!Array.isArray(invocation.capabilities) ||
          !invocation.capabilities.includes("fixture.record.read")) return rejected("CAPABILITY_DENIED");
      if (!isObject(invocation.input) || typeof invocation.input.record_id !== "string" ||
          invocation.input.record_id.length === 0) return rejected("INPUT_INVALID");
      if (typeof invocation.deadline_at === "string" && Number.isFinite(Date.parse(invocation.deadline_at)) &&
          Date.parse(invocation.deadline_at) <= Date.now()) return rejected("DEADLINE_EXCEEDED");

      const requested = normalizeExecutionClassification(invocation.execution_classification);
      if (!requested.valid) return rejected("INPUT_INVALID");
      if (requested.classification.execution_class !== "unknown") {
        const match = assertExecutionClassMatch(
          requested.classification.execution_class,
          READ_ONLY_REFERENCE_DESCRIPTOR.execution_classification.execution_class
        );
        if (!match.valid) return rejected("EXECUTION_CLASS_MISMATCH");
      }

      const value = records[invocation.input.record_id];
      if (value === undefined) {
        return {
          task_id: invocation.task_id,
          adapter_id: READ_ONLY_REFERENCE_DESCRIPTOR.adapter_id,
          adapter_version: READ_ONLY_REFERENCE_DESCRIPTOR.adapter_version,
          outcome: "failed",
          execution_mode: invocation.mode,
          execution_classification: requested.classification,
          error: { code: "RECORD_NOT_FOUND", retryable: false },
          retryable: false
        };
      }
      if (containsSecretKey(value)) return rejected("INPUT_INVALID");
      return {
        task_id: invocation.task_id,
        adapter_id: READ_ONLY_REFERENCE_DESCRIPTOR.adapter_id,
        adapter_version: READ_ONLY_REFERENCE_DESCRIPTOR.adapter_version,
        outcome: "succeeded",
        execution_mode: invocation.mode,
        execution_classification: requested.classification,
        output: structuredClone(value),
        retryable: false,
        idempotency: { declared: true, key: invocation.idempotency_key ?? null, disposition: "read_only_repeat_safe" }
      };
    }
  });
}
