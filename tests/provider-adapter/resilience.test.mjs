import test from "node:test";
import assert from "node:assert/strict";
import { normalizeProviderError, classifyProviderRetry, checkAdapterVersionCompatibility } from "../../src/provider-adapter/resilience.mjs";

test("normalizes common HTTP and provider errors",()=>{
 assert.equal(normalizeProviderError({status:429,retry_after_ms:1200,effect_state:"known_no_effect"}).code,"RATE_LIMITED");
 assert.equal(normalizeProviderError({status:503}).code,"PROVIDER_UNAVAILABLE");
 assert.equal(normalizeProviderError({provider_code:"DEADLINE_EXCEEDED"}).code,"TIMEOUT");
});
test("normalized diagnostics never echo provider-supplied messages",()=>{
 const r=normalizeProviderError({status:401,message:"token=private-value",effect_state:"known_no_effect"});
 assert.equal(r.message.includes("private-value"),false); assert.equal(r.code,"AUTHENTICATION_FAILED");
});
test("unknown side-effect state defaults conservatively",()=>{
 assert.equal(normalizeProviderError({status:429}).effect_state,"effect_possible");
});
test("rate-limit delay is bounded and malformed delay rejected",()=>{
 assert.equal(normalizeProviderError({status:429,retry_after_ms:900000}).retry_after_ms,300000);
 assert.equal(normalizeProviderError({status:429,retry_after_ms:-1}).retry_after_ms,null);
});
test("rate-limited request retries only with known absence of side effects and explicit delay",()=>{
 const e=normalizeProviderError({status:429,retry_after_ms:1500,effect_state:"known_no_effect"});
 assert.deepEqual(classifyProviderRetry({normalizedError:e}),{action:"retry_after_delay",reason:"rate_limited_with_known_no_effect",delay_ms:1500});
});
test("ambiguous outcomes never automatically retry",()=>{
 const e=normalizeProviderError({status:503,effect_state:"effect_possible"});
 assert.equal(classifyProviderRetry({normalizedError:e,idempotencyGuaranteed:true}).action,"do_not_retry");
});
test("transient errors require known no-effect and guaranteed idempotency",()=>{
 const e=normalizeProviderError({status:503,effect_state:"known_no_effect"});
 assert.equal(classifyProviderRetry({normalizedError:e}).action,"do_not_retry");
 assert.equal(classifyProviderRetry({normalizedError:e,idempotencyGuaranteed:true}).action,"retry_with_backoff");
});
test("retry budget is enforced",()=>{
 const e=normalizeProviderError({status:429,retry_after_ms:10,effect_state:"known_no_effect"});
 assert.equal(classifyProviderRetry({normalizedError:e,attempt:3,maxAttempts:3}).reason,"attempt_budget_exhausted");
});
test("same-major compatibility permits minor and patch updates",()=>{
 assert.equal(checkAdapterVersionCompatibility({actual:"1.4.2",minimum:"1.2.0"}).compatible,true);
 assert.equal(checkAdapterVersionCompatibility({actual:"2.0.0",minimum:"1.2.0"}).reason,"major_version_mismatch");
});
test("explicit version ranges are inclusive",()=>{
 assert.equal(checkAdapterVersionCompatibility({actual:"1.2.0",minimum:"1.2.0",maximum:"1.4.0",policy:"range"}).compatible,true);
 assert.equal(checkAdapterVersionCompatibility({actual:"1.4.1",minimum:"1.2.0",maximum:"1.4.0",policy:"range"}).reason,"above_maximum");
});
test("malformed versions and unknown policies fail closed",()=>{
 assert.equal(checkAdapterVersionCompatibility({actual:"1.2",minimum:"1.0.0"}).reason,"invalid_semver");
 assert.equal(checkAdapterVersionCompatibility({actual:"1.2.0",minimum:"1.0.0",policy:"best-effort"}).reason,"unsupported_policy");
});

import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";

test("normalized error schema accepts the synthetic rate-limit fixture and rejects unsafe delay", () => {
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  const schema = JSON.parse(readFileSync(new URL("../../schemas/provider-adapter/normalized-error/1.0.0.schema.json", import.meta.url), "utf8"));
  const fixture = JSON.parse(readFileSync(new URL("../../examples/provider-adapter/normalized-error-rate-limited.synthetic-1.0.0.json", import.meta.url), "utf8"));
  const validate = ajv.compile(schema);
  assert.equal(validate(fixture), true);
  assert.equal(validate({ ...fixture, retry_after_ms: 300001 }), false);
});


import { classifyProviderRetryWithinDeadline } from "../../src/provider-adapter/resilience.mjs";
const safeTransient = normalizeProviderError({ status: 503, effect_state: "known_no_effect" });

test("deadline-aware retry permits a delay that fits inside the remaining deadline", () => {
  assert.deepEqual(classifyProviderRetryWithinDeadline({
    normalizedError: safeTransient, idempotencyGuaranteed: true,
    now_ms: 1000, deadline_ms: 5000, retry_delay_ms: 1000
  }), {
    action: "retry_with_backoff", reason: "transient_error_and_idempotency_guaranteed",
    delay_ms: 1000, remaining_deadline_ms: 4000, deadline_checked: true,
    cancellation_state: "not_requested"
  });
});

test("retry is denied when its delay consumes the remaining deadline", () => {
  const result = classifyProviderRetryWithinDeadline({
    normalizedError: safeTransient, idempotencyGuaranteed: true,
    now_ms: 1000, deadline_ms: 2000, retry_delay_ms: 1000
  });
  assert.equal(result.reason, "retry_delay_exceeds_remaining_deadline");
});

test("expired or malformed deadlines fail closed", () => {
  assert.equal(classifyProviderRetryWithinDeadline({
    normalizedError: safeTransient, now_ms: 10, deadline_ms: 10
  }).reason, "invalid_or_expired_deadline");
  assert.equal(classifyProviderRetryWithinDeadline({
    normalizedError: safeTransient, now_ms: "10", deadline_ms: 100
  }).reason, "invalid_or_expired_deadline");
});

test("missing or malformed backoff delay fails closed", () => {
  assert.equal(classifyProviderRetryWithinDeadline({
    normalizedError: safeTransient, idempotencyGuaranteed: true,
    now_ms: 0, deadline_ms: 1000
  }).reason, "retry_delay_unavailable");
});

test("pending and acknowledged cancellation block retries", () => {
  for (const state of ["requested", "pending", "acknowledged"]) {
    const result = classifyProviderRetryWithinDeadline({
      normalizedError: safeTransient, idempotencyGuaranteed: true,
      now_ms: 0, deadline_ms: 1000, retry_delay_ms: 10,
      cancellation_state: state
    });
    assert.equal(result.action, "do_not_retry");
    assert.equal(result.reason, state === "acknowledged"
      ? "cancellation_acknowledged" : "cancellation_in_progress");
  }
});

test("unsupported cancellation does not imply cancellation occurred", () => {
  const result = classifyProviderRetryWithinDeadline({
    normalizedError: safeTransient, idempotencyGuaranteed: true,
    now_ms: 0, deadline_ms: 1000, retry_delay_ms: 10,
    cancellation_state: "unsupported"
  });
  assert.equal(result.action, "retry_with_backoff");
});

test("deadline-aware policy retains side-effect and attempt-budget gates", () => {
  const ambiguous = normalizeProviderError({ status: 503, effect_state: "effect_possible" });
  assert.equal(classifyProviderRetryWithinDeadline({
    normalizedError: ambiguous, idempotencyGuaranteed: true,
    now_ms: 0, deadline_ms: 1000, retry_delay_ms: 10
  }).reason, "side_effect_state_not_proven_absent");
  assert.equal(classifyProviderRetryWithinDeadline({
    normalizedError: safeTransient, idempotencyGuaranteed: true, attempt: 3, maxAttempts: 3,
    now_ms: 0, deadline_ms: 1000, retry_delay_ms: 10
  }).reason, "attempt_budget_exhausted");
});

test("rate-limit delay is checked against the same task deadline", () => {
  const limited = normalizeProviderError({
    status: 429, retry_after_ms: 1500, effect_state: "known_no_effect"
  });
  assert.equal(classifyProviderRetryWithinDeadline({
    normalizedError: limited, now_ms: 1000, deadline_ms: 3000
  }).delay_ms, 1500);
  assert.equal(classifyProviderRetryWithinDeadline({
    normalizedError: limited, now_ms: 1000, deadline_ms: 2000
  }).reason, "retry_delay_exceeds_remaining_deadline");
});
