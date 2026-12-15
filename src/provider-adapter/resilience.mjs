const MAX_RETRY_AFTER_MS = 300_000;
const STATUS_TO_CODE = new Map([[400,"INVALID_REQUEST"],[401,"AUTHENTICATION_FAILED"],[403,"AUTHORIZATION_DENIED"],[404,"NOT_FOUND"],[408,"TIMEOUT"],[409,"CONFLICT"],[425,"RATE_LIMITED"],[429,"RATE_LIMITED"],[500,"PROVIDER_ERROR"],[502,"PROVIDER_UNAVAILABLE"],[503,"PROVIDER_UNAVAILABLE"],[504,"TIMEOUT"]]);
const SAFE_MESSAGES = Object.freeze({
  INVALID_REQUEST:"The provider rejected the request as invalid.",
  AUTHENTICATION_FAILED:"The provider did not accept the configured authentication.",
  AUTHORIZATION_DENIED:"The provider denied the requested operation.",
  NOT_FOUND:"The requested provider resource was not found.",
  CONFLICT:"The provider reported a resource or state conflict.",
  RATE_LIMITED:"The provider rate limit was reached.",
  TIMEOUT:"The provider request timed out.",
  PROVIDER_UNAVAILABLE:"The provider is temporarily unavailable.",
  PROVIDER_ERROR:"The provider returned an unsuccessful response."
});
function clampRetryAfter(value) {
  if (!Number.isInteger(value) || value < 0) return null;
  return Math.min(value, MAX_RETRY_AFTER_MS);
}
export function normalizeProviderError(input = {}) {
  const status = Number.isInteger(input.status) ? input.status : null;
  const providerCode = typeof input.provider_code === "string" ? input.provider_code.toUpperCase() : "";
  let code = STATUS_TO_CODE.get(status) ?? "PROVIDER_ERROR";
  if (["RATE_LIMIT","TOO_MANY_REQUESTS","THROTTLED"].includes(providerCode)) code = "RATE_LIMITED";
  if (["SERVICE_UNAVAILABLE","TEMPORARILY_UNAVAILABLE"].includes(providerCode)) code = "PROVIDER_UNAVAILABLE";
  if (["DEADLINE_EXCEEDED","REQUEST_TIMEOUT"].includes(providerCode)) code = "TIMEOUT";
  const effectState = ["known_no_effect","effect_possible","effect_confirmed"].includes(input.effect_state)
    ? input.effect_state : "effect_possible";
  return {
    code, message: SAFE_MESSAGES[code], http_status: status, effect_state: effectState,
    retry_after_ms: code === "RATE_LIMITED" ? clampRetryAfter(input.retry_after_ms) : null
  };
}
export function classifyProviderRetry({ normalizedError, attempt = 1, maxAttempts = 3, idempotencyGuaranteed = false }) {
  if (!normalizedError || !SAFE_MESSAGES[normalizedError.code]) return { action:"do_not_retry",reason:"unrecognized_error" };
  if (!Number.isInteger(attempt) || !Number.isInteger(maxAttempts) || attempt < 1 || maxAttempts < 1)
    return { action:"do_not_retry",reason:"invalid_attempt_budget" };
  if (normalizedError.effect_state !== "known_no_effect")
    return { action:"do_not_retry",reason:"side_effect_state_not_proven_absent" };
  if (attempt >= maxAttempts) return { action:"do_not_retry",reason:"attempt_budget_exhausted" };
  if (normalizedError.code === "RATE_LIMITED") {
    if (!Number.isInteger(normalizedError.retry_after_ms) || normalizedError.retry_after_ms < 0)
      return { action:"defer_for_reconciliation",reason:"rate_limit_retry_delay_unavailable" };
    return { action:"retry_after_delay",reason:"rate_limited_with_known_no_effect",
      delay_ms:Math.min(normalizedError.retry_after_ms,MAX_RETRY_AFTER_MS) };
  }
  if (["TIMEOUT","PROVIDER_UNAVAILABLE","PROVIDER_ERROR"].includes(normalizedError.code) && idempotencyGuaranteed)
    return { action:"retry_with_backoff",reason:"transient_error_and_idempotency_guaranteed" };
  return { action:"do_not_retry",reason:"error_not_safe_for_automatic_retry" };
}
function parseVersion(value) {
  if (typeof value !== "string" || !/^(0|[1-9][0-9]*)([.])(0|[1-9][0-9]*)([.])(0|[1-9][0-9]*)$/.test(value)) return null;
  return value.split(".").map(Number);
}
function compareVersions(left,right) {
  for (let i=0;i<3;i++) if (left[i]!==right[i]) return left[i]<right[i]?-1:1;
  return 0;
}
export function checkAdapterVersionCompatibility({ actual, minimum, maximum = null, policy = "same-major" }) {
  const a=parseVersion(actual), min=parseVersion(minimum), max=maximum===null?null:parseVersion(maximum);
  if (!a || !min || (maximum!==null && !max)) return { compatible:false,reason:"invalid_semver" };
  if (!["same-major","range"].includes(policy)) return { compatible:false,reason:"unsupported_policy" };
  if (compareVersions(a,min)<0) return { compatible:false,reason:"below_minimum" };
  if (max && compareVersions(a,max)>0) return { compatible:false,reason:"above_maximum" };
  if (policy==="same-major" && a[0]!==min[0]) return { compatible:false,reason:"major_version_mismatch" };
  return { compatible:true,reason:"compatible" };
}


/**
 * Deadline-aware retry classification. This is a pure decision function:
 * it never sleeps, dispatches a retry, or sends a cancellation signal.
 * now_ms/deadline_ms and retry_delay_ms are caller-supplied monotonic-clock
 * values in the same unit (milliseconds).
 */
export function classifyProviderRetryWithinDeadline({
  normalizedError, attempt = 1, maxAttempts = 3, idempotencyGuaranteed = false,
  now_ms, deadline_ms, retry_delay_ms, cancellation_state = "not_requested"
}) {
  if (!Number.isFinite(now_ms) || !Number.isFinite(deadline_ms) || deadline_ms <= now_ms)
    return { action: "do_not_retry", reason: "invalid_or_expired_deadline" };
  if (!["not_requested", "unsupported", "requested", "pending", "acknowledged"].includes(cancellation_state))
    return { action: "do_not_retry", reason: "invalid_cancellation_state" };
  if (["requested", "pending", "acknowledged"].includes(cancellation_state))
    return { action: "do_not_retry", reason: cancellation_state === "acknowledged"
      ? "cancellation_acknowledged" : "cancellation_in_progress" };

  const base = classifyProviderRetry({ normalizedError, attempt, maxAttempts, idempotencyGuaranteed });
  if (base.action === "do_not_retry" || base.action === "defer_for_reconciliation") return base;

  const delay = base.action === "retry_after_delay" ? base.delay_ms : retry_delay_ms;
  if (!Number.isFinite(delay) || !Number.isInteger(delay) || delay < 0)
    return { action: "do_not_retry", reason: "retry_delay_unavailable" };
  const remaining = deadline_ms - now_ms;
  if (delay >= remaining)
    return { action: "do_not_retry", reason: "retry_delay_exceeds_remaining_deadline",
      remaining_deadline_ms: remaining, delay_ms: delay };

  return { ...base, delay_ms: delay, remaining_deadline_ms: remaining,
    deadline_checked: true, cancellation_state };
}
