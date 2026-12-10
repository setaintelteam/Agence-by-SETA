import { validateTaskEnvelope } from "../task-envelope/validate.mjs";
import { transitionTaskState } from "../task-envelope/lifecycle.mjs";
import { evaluateTaskPolicy } from "../policy/evaluate.mjs";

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
    task_id: envelope?.task_id ?? null,
    status,
    execution_mode: envelope?.mode ?? null,
    simulated: envelope?.mode !== "live",
    // JavaScript adapter callbacks are trusted code, not sandboxed code.
    side_effects_performed: "not_verified",
    events,
    ...extra
  };
}

/**
 * In-memory Agence dispatcher. This is not a durable queue or production service.
 * authenticatedPrincipalId must come from a trusted caller boundary; comparing it
 * with envelope.actor is only a consistency check, not authentication.
 *
 * Adapter callbacks are trusted application code and are not sandboxed. The
 * simulate contract must be reviewed to ensure adapters do not perform side effects.
 */
export function createDispatcher({ adapters = [], clock = () => new Date() } = {}) {
  const registry = new Map();
  const idempotency = new Map();
  const inFlight = new Map();

  for (const adapter of adapters) {
    if (!adapter || typeof adapter.taskType !== "string" || !adapter.taskType) {
      throw new TypeError("adapter.taskType is required");
    }
    if (registry.has(adapter.taskType)) throw new Error(`duplicate_adapter:${adapter.taskType}`);
    if (typeof adapter.simulate !== "function") {
      throw new TypeError(`adapter.simulate is required for ${adapter.taskType}`);
    }
    registry.set(adapter.taskType, Object.freeze({
      requiredCapabilities: [],
      supportedModes: ["simulation", "test"],
      ...adapter
    }));
  }

  return Object.freeze({
    listAdapters() {
      return [...registry.values()].map(adapter => ({
        task_type: adapter.taskType,
        version: adapter.version ?? "0.1.0",
        required_capabilities: [...(adapter.requiredCapabilities ?? [])],
        supported_modes: [...(adapter.supportedModes ?? [])]
      }));
    },

    async dispatch(envelope, { authenticatedPrincipalId } = {}) {
      const validation = validateTaskEnvelope(envelope);
      if (!validation.valid) {
        return {
          task_id: envelope?.task_id ?? null,
          status: "REJECTED",
          simulated: false,
          side_effects_performed: "not_applicable",
          errors: validation.errors,
          events: []
        };
      }

      let task = { task_id: envelope.task_id, status: "RECEIVED", events: [] };
      const advance = (next, reason) => {
        const result = transitionTaskState(task, next, {
          at: clock().toISOString(),
          actor: "AGENCE-DISPATCHER",
          reason
        });
        if (!result.ok) throw new Error(`lifecycle_transition_failed:${result.error}`);
        task = result.task;
      };
      const reject = code => {
        advance("REJECTED", code);
        return makeResult(envelope, "REJECTED", task.events, {
          errors: [{ code }]
        });
      };

      advance("VALIDATED", "task_envelope_valid");
      if (typeof authenticatedPrincipalId !== "string" ||
          authenticatedPrincipalId.length === 0 ||
          authenticatedPrincipalId !== envelope.actor.principal_id) {
        return reject("actor_authentication_mismatch");
      }
      if (envelope.mode === "live") return reject("live_execution_disabled");

      const adapter = registry.get(envelope.task_type);
      if (!adapter) return reject("adapter_not_registered");

      const policy = evaluateTaskPolicy(envelope, adapter);
      if (!policy.allowed) {
        advance("REJECTED", "policy_denied");
        return makeResult(envelope, "REJECTED", task.events, {
          policy,
          errors: policy.reasons.map(code => ({ code }))
        });
      }

      const idempotencyKey = `${envelope.actor.principal_id}:${envelope.idempotency_key}`;
      if (idempotency.has(idempotencyKey)) {
        return { ...idempotency.get(idempotencyKey), duplicate: true };
      }
      if (inFlight.has(idempotencyKey)) {
        return { ...(await inFlight.get(idempotencyKey)), duplicate: true };
      }

      const execution = (async () => {
        advance("QUEUED", "simulation_accepted");
        advance("RUNNING", "simulation_started");
        const startedAt = clock().toISOString();
        try {
          const output = await adapter.simulate(freezeCopy(envelope.payload), Object.freeze({
            taskId: envelope.task_id,
            taskType: envelope.task_type,
            mode: envelope.mode,
            actorId: envelope.actor.principal_id,
            startedAt
          }));
          advance("SUCCEEDED", "simulation_completed");
          return makeResult(envelope, "SUCCEEDED", task.events, {
            started_at: startedAt,
            completed_at: clock().toISOString(),
            output: output === undefined ? null : output,
            adapter: { id: adapter.taskType, version: adapter.version ?? "0.1.0" }
          });
        } catch (error) {
          advance("FAILED", "simulation_failed");
          return makeResult(envelope, "FAILED", task.events, {
            started_at: startedAt,
            completed_at: clock().toISOString(),
            error: {
              code: "simulation_failed",
              message: error instanceof Error ? error.message : "Unknown simulation error"
            },
            adapter: { id: adapter.taskType, version: adapter.version ?? "0.1.0" }
          });
        }
      })();

      inFlight.set(idempotencyKey, execution);
      try {
        const result = await execution;
        idempotency.set(idempotencyKey, result);
        return result;
      } finally {
        inFlight.delete(idempotencyKey);
      }
    }
  });
}
