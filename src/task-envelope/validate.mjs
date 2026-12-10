const TOP_LEVEL_KEYS = new Set([
  "envelope_version", "task_id", "task_type", "created_at", "actor", "mode",
  "authorization", "idempotency_key", "payload", "deadline_at", "correlation_id",
  "parent_task_id", "policy_version", "evidence_refs", "requested_capabilities",
  "execution_classification"
]);

const ACTOR_KEYS = new Set(["principal_id", "principal_type"]);
const AUTHORIZATION_KEYS = new Set([
  "decision", "scope", "approver", "approved_at", "expires_at"
]);
const CLASSIFICATION_KEYS = new Set(["classification_version", "execution_class", "evidence_refs"]);
const EXECUTION_CLASSES = new Set(["unknown", "simulation", "virtual", "physical"]);
const PRINCIPAL_TYPES = new Set(["human", "service", "agent", "system"]);
const MODES = new Set(["simulation", "test", "live"]);
const DECISIONS = new Set(["DENY", "TEST_ONLY", "APPROVED"]);
const TASK_TYPE = /^[a-z0-9][a-z0-9._:-]*$/;
const RFC3339 = /^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2}):(\\d{2})(?:\\.\\d+)?(Z|([+-])(\\d{2}):(\\d{2}))$/;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasOnlyKeys(value, allowed, path, errors) {
  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) errors.push({ path: `${path}.${key}`, code: "additional_property" });
  }
}

function requireString(value, path, errors, { min = 1, max = 200, pattern } = {}) {
  if (typeof value !== "string" || value.length < min || value.length > max) {
    errors.push({ path, code: "invalid_string" });
    return;
  }
  if (pattern && !pattern.test(value)) errors.push({ path, code: "invalid_format" });
}

function requireTimestamp(value, path, errors, optional = false) {
  if (optional && value === undefined) return;
  if (typeof value !== "string") {
    errors.push({ path, code: "invalid_datetime" });
    return;
  }
  const match = RFC3339.exec(value);
  if (!match) {
    errors.push({ path, code: "invalid_datetime" });
    return;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const monthDays = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const offsetHour = match[9] === undefined ? 0 : Number(match[9]);
  const offsetMinute = match[10] === undefined ? 0 : Number(match[10]);
  const calendarValid =
    month >= 1 && month <= 12 &&
    day >= 1 && day <= (monthDays[month - 1] ?? 0) &&
    hour <= 23 && minute <= 59 && second <= 59 &&
    offsetHour <= 23 && offsetMinute <= 59;
  if (!calendarValid || Number.isNaN(Date.parse(value))) errors.push({ path, code: "invalid_datetime" });
}

function requireStringArray(value, path, errors, max = 200) {
  if (!Array.isArray(value)) {
    errors.push({ path, code: "invalid_array" });
    return;
  }
  const seen = new Set();
  value.forEach((item, index) => {
    requireString(item, `${path}[${index}]`, errors, { max });
    if (typeof item === "string") {
      if (seen.has(item)) errors.push({ path: `${path}[${index}]`, code: "duplicate_item" });
      seen.add(item);
    }
  });
}

function validateExecutionClassification(value, errors) {
  const path = "$.execution_classification";
  if (!isRecord(value)) {
    errors.push({ path, code: "object_required" });
    return;
  }
  hasOnlyKeys(value, CLASSIFICATION_KEYS, path, errors);
  if (value.classification_version !== "1.0.0") {
    errors.push({ path: `${path}.classification_version`, code: "unsupported_version" });
  }
  if (!EXECUTION_CLASSES.has(value.execution_class)) {
    errors.push({ path: `${path}.execution_class`, code: "invalid_enum" });
  }
  if (value.evidence_refs !== undefined) {
    requireStringArray(value.evidence_refs, `${path}.evidence_refs`, errors, 2000);
    if (Array.isArray(value.evidence_refs) && value.evidence_refs.length === 0) {
      errors.push({ path: `${path}.evidence_refs`, code: "empty_evidence_refs" });
    }
  }
  if (value.execution_class === "physical" &&
      (!Array.isArray(value.evidence_refs) || value.evidence_refs.length === 0)) {
    errors.push({ path: `${path}.evidence_refs`, code: "physical_class_requires_evidence_reference" });
  }
}

export function validateTaskEnvelope(input) {
  const errors = [];
  if (!isRecord(input)) return { valid: false, errors: [{ path: "$", code: "object_required" }] };

  hasOnlyKeys(input, TOP_LEVEL_KEYS, "$", errors);
  const version = input.envelope_version;
  if (version !== "1.0.0" && version !== "1.1.0") {
    errors.push({ path: "$.envelope_version", code: "unsupported_version" });
  }
  if (version === "1.1.0" && !Object.hasOwn(input, "execution_classification")) {
    errors.push({ path: "$.execution_classification", code: "required" });
  }
  if (version === "1.0.0" && Object.hasOwn(input, "execution_classification")) {
    errors.push({ path: "$.execution_classification", code: "field_not_supported_for_version" });
  }

  const required = [
    "envelope_version", "task_id", "task_type", "created_at", "actor", "mode",
    "authorization", "idempotency_key", "payload"
  ];
  for (const key of required) {
    if (!Object.hasOwn(input, key)) errors.push({ path: `$.${key}`, code: "required" });
  }

  requireString(input.task_id, "$.task_id", errors, { max: 200 });
  requireString(input.task_type, "$.task_type", errors, { min: 3, max: 200, pattern: TASK_TYPE });
  requireTimestamp(input.created_at, "$.created_at", errors);
  requireString(input.idempotency_key, "$.idempotency_key", errors, { max: 200 });

  if (!isRecord(input.actor)) {
    errors.push({ path: "$.actor", code: "object_required" });
  } else {
    hasOnlyKeys(input.actor, ACTOR_KEYS, "$.actor", errors);
    requireString(input.actor.principal_id, "$.actor.principal_id", errors, { max: 200 });
    if (!PRINCIPAL_TYPES.has(input.actor.principal_type)) {
      errors.push({ path: "$.actor.principal_type", code: "invalid_enum" });
    }
  }

  if (!MODES.has(input.mode)) errors.push({ path: "$.mode", code: "invalid_enum" });

  if (!isRecord(input.authorization)) {
    errors.push({ path: "$.authorization", code: "object_required" });
  } else {
    const auth = input.authorization;
    hasOnlyKeys(auth, AUTHORIZATION_KEYS, "$.authorization", errors);
    if (!DECISIONS.has(auth.decision)) errors.push({ path: "$.authorization.decision", code: "invalid_enum" });
    requireStringArray(auth.scope, "$.authorization.scope", errors, 200);
    if (Array.isArray(auth.scope) && auth.scope.length === 0) errors.push({ path: "$.authorization.scope", code: "empty_scope" });
    if (auth.decision === "APPROVED") {
      for (const key of ["approver", "approved_at", "expires_at"]) {
        if (auth[key] === undefined) errors.push({ path: `$.authorization.${key}`, code: "required_for_approval" });
      }
    }
    if (auth.approver !== undefined) requireString(auth.approver, "$.authorization.approver", errors, { max: 200 });
    requireTimestamp(auth.approved_at, "$.authorization.approved_at", errors, true);
    requireTimestamp(auth.expires_at, "$.authorization.expires_at", errors, true);
    if ((auth.decision === "DENY" || auth.decision === "TEST_ONLY") && input.mode === "live") {
      errors.push({ path: "$.mode", code: "live_mode_not_permitted_for_decision" });
    }
  }

  if (!isRecord(input.payload)) errors.push({ path: "$.payload", code: "object_required" });
  if (input.execution_classification !== undefined && version === "1.1.0") {
    validateExecutionClassification(input.execution_classification, errors);
  }

  requireTimestamp(input.deadline_at, "$.deadline_at", errors, true);
  for (const key of ["correlation_id", "parent_task_id", "policy_version"]) {
    if (input[key] !== undefined) requireString(input[key], `$.${key}`, errors, { max: 200 });
  }
  for (const key of ["evidence_refs", "requested_capabilities"]) {
    if (input[key] !== undefined) requireStringArray(input[key], `$.${key}`, errors, key === "evidence_refs" ? 2000 : 200);
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Explicitly migrate a valid 1.0.0 envelope to 1.1.0.
 * The prior record contains no execution evidence, so classification is unknown.
 */
export function upgradeTaskEnvelopeToV1_1(input) {
  const validation = validateTaskEnvelope(input);
  if (!validation.valid) return { ok: false, errors: validation.errors };
  if (input.envelope_version !== "1.0.0") {
    return { ok: false, errors: [{ path: "$.envelope_version", code: "source_version_must_be_1_0_0" }] };
  }
  const envelope = {
    ...input,
    envelope_version: "1.1.0",
    execution_classification: {
      classification_version: "1.0.0",
      execution_class: "unknown"
    }
  };
  return { ok: true, envelope };
}
