const MODES = new Set(["test", "simulation"]);
const RESULT_STATUSES = new Set(["SUCCEEDED", "FAILED", "CANCELLED", "TIMED_OUT"]);
const ID = /^[a-z0-9][a-z0-9._:-]{2,199}$/;
const errors = (items) => ({ valid: items.length === 0, errors: items });

function record(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function onlyKeys(value, allowed, issues) {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) issues.push({ path: `$.${key}`, code: "additional_property" });
  }
}
function string(value, pattern = null) {
  return typeof value === "string" && value.length > 0 && (!pattern || pattern.test(value));
}

/** Validate a declarative adapter descriptor. This validates shape, not safety of handler code. */
export function validateAdapterDescriptor(input) {
  const issues = [];
  if (!record(input)) return errors([{ path: "$", code: "object_required" }]);
  onlyKeys(input, ["contract_version", "adapter_id", "task_type", "version", "supported_modes", "required_capabilities", "payload_schema", "timeout_ms", "cancellation", "idempotency"], issues);
  const required = ["contract_version", "adapter_id", "task_type", "version",
    "supported_modes", "required_capabilities", "payload_schema", "timeout_ms",
    "cancellation", "idempotency"];
  for (const key of required) if (!Object.hasOwn(input, key)) issues.push({ path: `$.${key}`, code: "required" });
  if (input.contract_version !== "1.0.0") issues.push({ path: "$.contract_version", code: "unsupported_version" });
  if (!string(input.adapter_id, ID)) issues.push({ path: "$.adapter_id", code: "invalid_identifier" });
  if (!string(input.task_type, ID)) issues.push({ path: "$.task_type", code: "invalid_identifier" });
  if (!string(input.version, /^\d+\.\d+\.\d+$/)) issues.push({ path: "$.version", code: "invalid_semver" });
  if (!Array.isArray(input.supported_modes) || input.supported_modes.length === 0 ||
      input.supported_modes.some(mode => !MODES.has(mode))) issues.push({ path: "$.supported_modes", code: "invalid_modes" });
  if (!Array.isArray(input.required_capabilities) ||
      input.required_capabilities.some(capability => !string(capability)) ||
      new Set(input.required_capabilities).size !== input.required_capabilities.length) {
    issues.push({ path: "$.required_capabilities", code: "invalid_capabilities" });
  }
  if (!record(input.payload_schema) || input.payload_schema.type !== "object") {
    issues.push({ path: "$.payload_schema", code: "object_schema_required" });
  }
  if (!Number.isInteger(input.timeout_ms) || input.timeout_ms < 1 || input.timeout_ms > 30000) {
    issues.push({ path: "$.timeout_ms", code: "timeout_out_of_range" });
  }
  if (input.cancellation !== "cooperative") issues.push({ path: "$.cancellation", code: "unsupported_cancellation_contract" });
  if (input.idempotency !== "process-local") issues.push({ path: "$.idempotency", code: "unsupported_idempotency_contract" });
  return errors(issues);
}

/** Validate the normalized invocation passed to an adapter handler. */
export function validateAdapterInvocation(input) {
  const issues = [];
  if (!record(input)) return errors([{ path: "$", code: "object_required" }]);
  onlyKeys(input, ["invocation_version", "task_id", "adapter_id", "idempotency_key", "mode", "payload", "deadline_at", "signal"], issues);
  if (input.invocation_version !== "1.0.0") issues.push({ path: "$.invocation_version", code: "unsupported_version" });
  for (const key of ["task_id", "adapter_id", "idempotency_key"]) {
    if (!string(input[key])) issues.push({ path: `$.${key}`, code: "required_string" });
  }
  if (!MODES.has(input.mode)) issues.push({ path: "$.mode", code: "live_or_unknown_mode_rejected" });
  if (!record(input.payload)) issues.push({ path: "$.payload", code: "object_required" });
  if (!string(input.deadline_at) || Number.isNaN(Date.parse(input.deadline_at))) {
    issues.push({ path: "$.deadline_at", code: "invalid_datetime" });
  }
  if (input.signal !== undefined && (typeof input.signal !== "object" || input.signal === null ||
      typeof input.signal.aborted !== "boolean")) {
    issues.push({ path: "$.signal", code: "invalid_abort_signal" });
  }
  return errors(issues);
}

/** Validate normalized adapter output; never treats an output as proof of external side effects. */
export function validateAdapterResult(input) {
  const issues = [];
  if (!record(input)) return errors([{ path: "$", code: "object_required" }]);
  onlyKeys(input, ["result_version", "status", "output", "error", "duration_ms", "side_effects"], issues);
  if (input.result_version !== "1.0.0") issues.push({ path: "$.result_version", code: "unsupported_version" });
  if (!RESULT_STATUSES.has(input.status)) issues.push({ path: "$.status", code: "invalid_status" });
  if (input.status === "SUCCEEDED" && !Object.hasOwn(input, "output")) {
    issues.push({ path: "$.output", code: "required_for_success" });
  }
  if (["FAILED", "TIMED_OUT"].includes(input.status) &&
      (!record(input.error) || !string(input.error.code) || !string(input.error.message))) {
    issues.push({ path: "$.error", code: "structured_error_required" });
  }
  if (input.status === "CANCELLED" && input.error !== undefined &&
      (!record(input.error) || !string(input.error.code) || !string(input.error.message))) {
    issues.push({ path: "$.error", code: "invalid_structured_error" });
  }
  if (input.duration_ms !== undefined && (!Number.isFinite(input.duration_ms) || input.duration_ms < 0)) {
    issues.push({ path: "$.duration_ms", code: "invalid_duration" });
  }
  if (input.side_effects !== "not_claimed") {
    issues.push({ path: "$.side_effects", code: "side_effect_claim_not_permitted" });
  }
  return errors(issues);
}
