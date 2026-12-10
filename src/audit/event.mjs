const EVENT_TYPES = new Set([
  "TASK_RECEIVED", "TASK_VALIDATED", "AUTHENTICATION_SUCCEEDED",
  "AUTHENTICATION_FAILED", "AUTHORIZATION_DECIDED", "ADAPTER_STARTED",
  "ADAPTER_COMPLETED", "ADAPTER_FAILED", "ADAPTER_CANCELLED", "ADAPTER_TIMED_OUT"
]);
const DECISIONS = new Set(["ALLOW_TEST_OR_SIMULATION", "DENY", "NOT_EVALUATED"]);
const STATUSES = new Set(["RECEIVED", "VALIDATED", "REJECTED", "QUEUED", "RUNNING", "SUCCEEDED", "FAILED", "CANCELLED", "TIMED_OUT", "EXPIRED"]);
const ID = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{2,199}$/;
const SHA256 = /^sha256:[a-f0-9]{64}$/;
const issues = list => ({ valid: list.length === 0, errors: list });
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const nonempty = value => typeof value === "string" && value.trim().length > 0;
function strictKeys(value, allowed, path, errors) {
  for (const key of Object.keys(value)) if (!allowed.includes(key)) errors.push({ path: path + "." + key, code: "additional_property" });
}
function required(value, keys, path, errors) {
  for (const key of keys) if (!Object.hasOwn(value, key)) errors.push({ path: path + "." + key, code: "required" });
}
function validTimestamp(value) {
  if (typeof value !== "string") return false;
  const match = /^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2}):(\\d{2})(?:\\.\\d+)?(?:Z|[+-]\\d{2}:\\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const hour = Number(match[4]), minute = Number(match[5]), second = Number(match[6]);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return month >= 1 && month <= 12 && day >= 1 && day <= (days[month - 1] ?? 0) &&
    hour <= 23 && minute <= 59 && second <= 59 && !Number.isNaN(Date.parse(value));
}

/**
 * Validates an allowlisted audit event. Never accepts credentials, payloads,
 * free-text messages, output, headers, or arbitrary metadata.
 */
export function validateAuditEvent(input) {
  const errors = [];
  if (!object(input)) return issues([{ path: "$", code: "object_required" }]);
  strictKeys(input, [
    "event_version", "event_id", "event_type", "occurred_at", "actor",
    "task", "action", "resource_ref", "policy", "approval_ref",
    "adapter", "result", "correlation_id", "idempotency_fingerprint"
  ], "$", errors);
  required(input, ["event_version", "event_id", "event_type", "occurred_at", "actor", "task", "action", "policy", "correlation_id"], "$", errors);
  if (input.event_version !== "1.0.0") errors.push({ path: "$.event_version", code: "unsupported_version" });
  if (!nonempty(input.event_id) || !ID.test(input.event_id)) errors.push({ path: "$.event_id", code: "invalid_identifier" });
  if (!EVENT_TYPES.has(input.event_type)) errors.push({ path: "$.event_type", code: "invalid_event_type" });
  if (!nonempty(input.occurred_at) || Number.isNaN(Date.parse(input.occurred_at)) || !/^\d{4}-\d{2}-\d{2}T/.test(input.occurred_at)) {
    errors.push({ path: "$.occurred_at", code: "invalid_datetime" });
  }
  if (!object(input.actor)) errors.push({ path: "$.actor", code: "object_required" });
  else {
    strictKeys(input.actor, ["principal_ref", "issuer", "verified"], "$.actor", errors);
    required(input.actor, ["principal_ref", "verified"], "$.actor", errors);
    if (!nonempty(input.actor.principal_ref) || !ID.test(input.actor.principal_ref)) errors.push({ path: "$.actor.principal_ref", code: "invalid_pseudonymous_reference" });
    if (input.actor.issuer !== undefined && !nonempty(input.actor.issuer)) errors.push({ path: "$.actor.issuer", code: "invalid_issuer" });
    if (typeof input.actor.verified !== "boolean") errors.push({ path: "$.actor.verified", code: "boolean_required" });
  }
  if (!object(input.task)) errors.push({ path: "$.task", code: "object_required" });
  else {
    strictKeys(input.task, ["task_id", "task_type"], "$.task", errors);
    required(input.task, ["task_id", "task_type"], "$.task", errors);
    for (const key of ["task_id", "task_type"]) if (!nonempty(input.task[key]) || !ID.test(input.task[key])) errors.push({ path: "$.task." + key, code: "invalid_identifier" });
  }
  if (!nonempty(input.action) || !ID.test(input.action)) errors.push({ path: "$.action", code: "invalid_identifier" });
  if (input.resource_ref !== undefined && (!nonempty(input.resource_ref) || !ID.test(input.resource_ref))) errors.push({ path: "$.resource_ref", code: "invalid_reference" });
  if (!object(input.policy)) errors.push({ path: "$.policy", code: "object_required" });
  else {
    strictKeys(input.policy, ["decision", "reason_codes"], "$.policy", errors);
    required(input.policy, ["decision", "reason_codes"], "$.policy", errors);
    if (!DECISIONS.has(input.policy.decision)) errors.push({ path: "$.policy.decision", code: "invalid_decision" });
    if (!Array.isArray(input.policy.reason_codes) || input.policy.reason_codes.some(code => !nonempty(code) || !ID.test(code))) errors.push({ path: "$.policy.reason_codes", code: "invalid_reason_codes" });
  }
  if (input.approval_ref !== undefined && (!nonempty(input.approval_ref) || !ID.test(input.approval_ref))) errors.push({ path: "$.approval_ref", code: "invalid_reference" });
  if (input.adapter !== undefined) {
    if (!object(input.adapter)) errors.push({ path: "$.adapter", code: "object_required" });
    else {
      strictKeys(input.adapter, ["adapter_id", "version"], "$.adapter", errors);
      required(input.adapter, ["adapter_id", "version"], "$.adapter", errors);
      if (!nonempty(input.adapter.adapter_id) || !ID.test(input.adapter.adapter_id)) errors.push({ path: "$.adapter.adapter_id", code: "invalid_identifier" });
      if (!nonempty(input.adapter.version) || !/^\d+\.\d+\.\d+$/.test(input.adapter.version)) errors.push({ path: "$.adapter.version", code: "invalid_semver" });
    }
  }
  if (input.result !== undefined) {
    if (!object(input.result)) errors.push({ path: "$.result", code: "object_required" });
    else {
      strictKeys(input.result, ["status", "error_code"], "$.result", errors);
      required(input.result, ["status"], "$.result", errors);
      if (!STATUSES.has(input.result.status)) errors.push({ path: "$.result.status", code: "invalid_status" });
      if (input.result.error_code !== undefined && (!nonempty(input.result.error_code) || !ID.test(input.result.error_code))) errors.push({ path: "$.result.error_code", code: "invalid_error_code" });
    }
  }
  if (!nonempty(input.correlation_id) || !ID.test(input.correlation_id)) errors.push({ path: "$.correlation_id", code: "invalid_identifier" });
  if (input.idempotency_fingerprint !== undefined && !SHA256.test(input.idempotency_fingerprint)) errors.push({ path: "$.idempotency_fingerprint", code: "invalid_fingerprint" });
  return issues(errors);
}

export function createAuditEvent(input) {
  const checked = validateAuditEvent(input);
  if (!checked.valid) throw new TypeError("invalid_audit_event:" + JSON.stringify(checked.errors));
  return Object.freeze({
    ...input,
    actor: Object.freeze({ ...input.actor }),
    task: Object.freeze({ ...input.task }),
    policy: Object.freeze({ ...input.policy, reason_codes: Object.freeze([...input.policy.reason_codes]) }),
    ...(input.adapter ? { adapter: Object.freeze({ ...input.adapter }) } : {}),
    ...(input.result ? { result: Object.freeze({ ...input.result }) } : {})
  });
}
