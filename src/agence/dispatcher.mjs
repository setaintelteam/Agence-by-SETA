import { validateTaskEnvelope } from "../task-envelope/validate.mjs";
import { transitionTaskState } from "../task-envelope/lifecycle.mjs";
import { evaluateTaskPolicy } from "../policy/evaluate.mjs";
import { evaluateAuthorization } from "../policy/authorize.mjs";
import { validateAdapterDescriptor, validateAdapterInvocation, validateAdapterResult } from "../adapters/contract.mjs";

function freezeCopy(value) {
  if (Array.isArray(value)) return Object.freeze(value.map(freezeCopy));
  if (value && typeof value === "object") {
    const copy = {};
    for (const [key, item] of Object.entries(value)) copy[key] = freezeCopy(item);
    return Object.freeze(copy);
  }
  return value;
}
function makeResult(envelope, status, events, extra = {}) {
  return {
    task_id: envelope?.task_id ?? null, status,
    execution_mode: envelope?.mode ?? null, simulated: envelope?.mode !== "live",
    side_effects_performed: "not_verified", events, ...extra
  };
}
function abortError(code, message) { return { code, message }; }

/**
 * In-memory simulation-only dispatcher. Adapter handlers are trusted JS, not
 * sandboxed. Timeout and caller cancellation are cooperative: AbortSignal is
 * delivered and dispatch stops waiting, but a handler ignoring it can continue
 * running. No hard interruption or side-effect guarantee exists.
 */
export function createDispatcher({ adapters = [], identityBoundary, verifyApproval, clock = () => new Date() } = {}) {
  const registry = new Map(), idempotency = new Map(), inFlight = new Map();
  for (const adapter of adapters) {
    if (!adapter || typeof adapter.simulate !== "function") throw new TypeError("adapter.simulate is required");
    const checked = validateAdapterDescriptor(adapter.descriptor);
    if (!checked.valid) throw new TypeError("invalid_adapter_descriptor:" + JSON.stringify(checked.errors));
    const descriptor = freezeCopy(adapter.descriptor);
    if (registry.has(descriptor.task_type)) throw new Error("duplicate_adapter:" + descriptor.task_type);
    registry.set(descriptor.task_type, Object.freeze({ descriptor, simulate: adapter.simulate }));
  }

  return Object.freeze({
    listAdapters() {
      return [...registry.values()].map(adapter => ({
        adapter_id: adapter.descriptor.adapter_id, task_type: adapter.descriptor.task_type,
        version: adapter.descriptor.version,
        required_capabilities: [...adapter.descriptor.required_capabilities],
        supported_modes: [...adapter.descriptor.supported_modes],
        timeout_ms: adapter.descriptor.timeout_ms, contract_version: adapter.descriptor.contract_version
      }));
    },

    async dispatch(envelope, { credential, signal: callerSignal } = {}) {
      const validation = validateTaskEnvelope(envelope);
      if (!validation.valid) return {
        task_id: envelope?.task_id ?? null, status: "REJECTED", simulated: false,
        side_effects_performed: "not_applicable", errors: validation.errors, events: []
      };
      if (callerSignal !== undefined && (!callerSignal || typeof callerSignal.aborted !== "boolean" ||
          typeof callerSignal.addEventListener !== "function")) {
        return makeResult(envelope, "REJECTED", [], { errors: [{ code: "invalid_cancellation_signal" }] });
      }

      let task = { task_id: envelope.task_id, status: "RECEIVED", events: [] };
      const advance = (next, reason) => {
        const result = transitionTaskState(task, next, {
          at: clock().toISOString(), actor: "AGENCE-DISPATCHER", reason
        });
        if (!result.ok) throw new Error("lifecycle_transition_failed:" + result.error);
        task = result.task;
      };
      const reject = code => {
        advance("REJECTED", code);
        return makeResult(envelope, "REJECTED", task.events, { errors: [{ code }] });
      };

      advance("VALIDATED", "task_envelope_valid");
      if (envelope.mode === "live") return reject("live_execution_disabled");
      if (!identityBoundary || typeof identityBoundary.authenticate !== "function") return reject("trusted_identity_boundary_unavailable");
      if (typeof verifyApproval !== "function") return reject("trusted_approval_verifier_unavailable");
      let authentication;
      try { authentication = await identityBoundary.authenticate(credential); }
      catch { return reject("identity_boundary_failed"); }
      if (authentication?.authenticated !== true || authentication.principal?.verified !== true ||
          typeof authentication.principal.subject !== "string" ||
          authentication.principal.subject !== envelope.actor.principal_id) return reject("actor_authentication_mismatch");
      const principal = authentication.principal;
      let approval;
      try { approval = await verifyApproval(envelope.authorization, principal, envelope); }
      catch { return reject("approval_verification_failed"); }
      if (!approval || approval.verified !== true) return reject("approval_not_verified");

      const adapter = registry.get(envelope.task_type);
      if (!adapter) return reject("adapter_not_registered");
      const capabilities = [...new Set([...adapter.descriptor.required_capabilities, ...(envelope.requested_capabilities ?? [])])];
      const checks = capabilities.map(capability => evaluateAuthorization({
        principal, approval,
        request: {
          task_id: envelope.task_id, action: envelope.task_type,
          resource: envelope.payload.resource ?? envelope.task_type, capability, mode: envelope.mode
        },
        now: clock().getTime()
      }));
      const denied = checks.find(check => !check.allowed);
      if (denied) {
        advance("REJECTED", "authorization_denied");
        return makeResult(envelope, "REJECTED", task.events, {
          authorization: denied, errors: denied.reasons.map(code => ({ code }))
        });
      }
      const policy = evaluateTaskPolicy(
        { ...envelope, authorization: { decision: "TEST_ONLY", scope: approval.scope } },
        { requiredCapabilities: adapter.descriptor.required_capabilities, supportedModes: adapter.descriptor.supported_modes }
      );
      if (!policy.allowed) {
        advance("REJECTED", "policy_denied");
        return makeResult(envelope, "REJECTED", task.events, {
          policy, errors: policy.reasons.map(code => ({ code }))
        });
      }

      const idempotencyKey = principal.subject + ":" + envelope.idempotency_key;
      if (idempotency.has(idempotencyKey)) return { ...idempotency.get(idempotencyKey), duplicate: true };
      if (inFlight.has(idempotencyKey)) return { ...(await inFlight.get(idempotencyKey)), duplicate: true };

      const execution = (async () => {
        advance("QUEUED", "simulation_accepted");
        if (callerSignal?.aborted) {
          advance("CANCELLED", "cancelled_before_start");
          return makeResult(envelope, "CANCELLED", task.events, {
            error: abortError("caller_cancelled", "Caller cancelled before adapter start.")
          });
        }
        advance("RUNNING", "simulation_started");
        const startedAt = clock(), controller = new AbortController();
        const onCallerAbort = () => controller.abort("caller_cancelled");
        callerSignal?.addEventListener("abort", onCallerAbort, { once: true });
        const invocation = Object.freeze({
          invocation_version: "1.0.0", task_id: envelope.task_id,
          adapter_id: adapter.descriptor.adapter_id, idempotency_key: envelope.idempotency_key,
          mode: envelope.mode, payload: freezeCopy(envelope.payload),
          deadline_at: new Date(startedAt.getTime() + adapter.descriptor.timeout_ms).toISOString(),
          signal: controller.signal
        });
        const invocationCheck = validateAdapterInvocation(invocation);
        if (!invocationCheck.valid) {
          callerSignal?.removeEventListener("abort", onCallerAbort);
          advance("FAILED", "adapter_invocation_invalid");
          return makeResult(envelope, "FAILED", task.events, {
            error: { code: "adapter_invocation_invalid", message: JSON.stringify(invocationCheck.errors) }
          });
        }

        let timer;
        const handlerOutcome = Promise.resolve()
          .then(() => adapter.simulate(invocation))
          .then(value => ({ kind: "completed", value }), error => ({ kind: "failed", error }));
        const timeoutOutcome = new Promise(resolve => {
          timer = setTimeout(() => {
            controller.abort("adapter_timeout");
            resolve({ kind: "timed_out" });
          }, adapter.descriptor.timeout_ms);
        });
        let removeCancelListener = () => {};
        const cancellationOutcome = callerSignal ? new Promise(resolve => {
          const onCancel = () => resolve({ kind: "cancelled" });
          if (callerSignal.aborted) onCancel();
          else callerSignal.addEventListener("abort", onCancel, { once: true });
          removeCancelListener = () => callerSignal.removeEventListener("abort", onCancel);
        }) : new Promise(() => {});
        let outcome;
        try { outcome = await Promise.race([handlerOutcome, timeoutOutcome, cancellationOutcome]); }
        finally {
          clearTimeout(timer);
          callerSignal?.removeEventListener("abort", onCallerAbort);
          removeCancelListener();
        }
        const duration = Math.max(0, clock().getTime() - startedAt.getTime());

        if (outcome.kind === "timed_out" || outcome.kind === "cancelled") {
          const timedOut = outcome.kind === "timed_out";
          const status = timedOut ? "TIMED_OUT" : "CANCELLED";
          const error = abortError(
            timedOut ? "adapter_timeout" : "caller_cancelled",
            timedOut ? "Deadline elapsed; adapter received an abort signal." : "Caller cancelled; adapter received an abort signal."
          );
          const normalized = {
            result_version: "1.0.0", status, error, duration_ms: duration, side_effects: "not_claimed"
          };
          const resultCheck = validateAdapterResult(normalized);
          if (!resultCheck.valid) throw new Error("internal_adapter_result_invalid:" + JSON.stringify(resultCheck.errors));
          advance(status, timedOut ? "adapter_deadline_elapsed" : "caller_cancelled");
          return makeResult(envelope, status, task.events, {
            started_at: startedAt.toISOString(), completed_at: clock().toISOString(),
            error, adapter: { id: adapter.descriptor.adapter_id, version: adapter.descriptor.version },
            adapter_result: normalized, handler_may_still_be_running: true
          });
        }

        if (outcome.kind === "failed") {
          const error = abortError("simulation_failed", outcome.error instanceof Error ? outcome.error.message : "Unknown simulation error");
          const normalized = {
            result_version: "1.0.0", status: "FAILED", error,
            duration_ms: duration, side_effects: "not_claimed"
          };
          const resultCheck = validateAdapterResult(normalized);
          if (!resultCheck.valid) throw new Error("internal_adapter_result_invalid:" + JSON.stringify(resultCheck.errors));
          advance("FAILED", "simulation_failed");
          return makeResult(envelope, "FAILED", task.events, {
            started_at: startedAt.toISOString(), completed_at: clock().toISOString(),
            error, adapter: { id: adapter.descriptor.adapter_id, version: adapter.descriptor.version },
            adapter_result: normalized
          });
        }

        const normalized = {
          result_version: "1.0.0", status: "SUCCEEDED",
          output: outcome.value === undefined ? null : outcome.value,
          duration_ms: duration, side_effects: "not_claimed"
        };
        const resultCheck = validateAdapterResult(normalized);
        if (!resultCheck.valid) {
          const error = { code: "adapter_result_invalid", message: JSON.stringify(resultCheck.errors) };
          advance("FAILED", "adapter_result_invalid");
          return makeResult(envelope, "FAILED", task.events, { error });
        }
        advance("SUCCEEDED", "simulation_completed");
        return makeResult(envelope, "SUCCEEDED", task.events, {
          started_at: startedAt.toISOString(), completed_at: clock().toISOString(),
          output: normalized.output,
          adapter: { id: adapter.descriptor.adapter_id, version: adapter.descriptor.version },
          adapter_result: normalized
        });
      })();

      inFlight.set(idempotencyKey, execution);
      try {
        const result = await execution;
        idempotency.set(idempotencyKey, result);
        return result;
      } finally { inFlight.delete(idempotencyKey); }
    }
  });
}
