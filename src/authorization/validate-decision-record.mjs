import { createHash } from "node:crypto";

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validTimestamp(value) {
  if (typeof value !== "string") return false;
  const match = /^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2}):(\\d{2})(?:\\.\\d+)?(Z|([+-])(\\d{2}):(\\d{2}))$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const offsetHour = match[9] === undefined ? 0 : Number(match[9]);
  const offsetMinute = match[10] === undefined ? 0 : Number(match[10]);
  return year >= 1 && year <= 9999 &&
    month >= 1 && month <= 12 &&
    day >= 1 && day <= (days[month - 1] ?? 0) &&
    hour <= 23 && minute <= 59 && second <= 59 &&
    offsetHour <= 23 && offsetMinute <= 59 &&
    Number.isFinite(Date.parse(value));
}

function canonicalize(value) {
  if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number" && Number.isFinite(value)) return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  if (isRecord(value)) {
    const keys = Object.keys(value).sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalize(value[key])}`).join(",")}}`;
  }
  throw new TypeError("canonical request must contain only JSON values");
}

/** Canonical JSON v1: recursively sort object keys; preserve array order; UTF-8 encode. */
export function digestCanonicalRequest(request) {
  if (!isRecord(request)) throw new TypeError("request must be a JSON object");
  const canonical = canonicalize(request);
  return `sha256:${createHash("sha256").update(canonical, "utf8").digest("hex")}`;
}

/**
 * Checks record/request semantic consistency only.
 * It does not verify signatures, issuers, grant authority, approval authenticity,
 * revocation feeds, or durable audit. Those require independent trusted services.
 */
export function validateDecisionRecordSemantics(record, request, now) {
  const errors = [];
  if (!isRecord(record) || !isRecord(request) || !validTimestamp(now)) {
    return { valid: false, errors: ["invalid_input"] };
  }

  for (const field of ["operation_id", "resource_type", "resource_id", "mode"]) {
    if (typeof request[field] !== "string" || request[field].length === 0) {
      errors.push(`request_${field}_missing`);
    } else if (record[field] !== request[field]) {
      errors.push(`request_${field}_mismatch`);
    }
  }

  if (!validTimestamp(record.evaluated_at) || !validTimestamp(record.expires_at)) {
    errors.push("invalid_record_timestamp");
  } else {
    const evaluated = Date.parse(record.evaluated_at);
    const expires = Date.parse(record.expires_at);
    const instant = Date.parse(now);
    if (expires <= evaluated) errors.push("non_positive_validity_window");
    if (evaluated > instant) errors.push("decision_from_future");
    if (expires <= instant) errors.push("decision_expired");
  }

  try {
    const digest = digestCanonicalRequest(request);
    if (record.request_digest !== digest) errors.push("request_digest_mismatch");
  } catch {
    errors.push("request_not_canonical_json");
  }

  if (record.execution_authorized !== false) errors.push("execution_must_remain_disabled");
  if (record.mode === "live" && (record.decision !== "deny" || record.reason_code !== "live_mode_blocked")) {
    errors.push("live_mode_must_deny");
  }
  return { valid: errors.length === 0, errors };
}
