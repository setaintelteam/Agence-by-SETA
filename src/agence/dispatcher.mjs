import { validateTaskEnvelope } from "../task-envelope/validate.mjs";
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

function makeResult(envelope, status, extra = {}) {
  return {
    task_id: envelope.task_id,
    status,
    execution_mode: envelope.mode,
    simulated: envelope.mode !== "live",
    // A JavaScript callback is not sandboxed. Adapter code is trusted code;
    // therefore the runtime cannot independently attest that it caused no effects.
    side_effects_performed: "not_verified",
    completed_at: new Date().toISOString(),
    ...extra
  };
}

/**
 * Construct an in-memory dispatcher whose policy rejects live execution.
 *
 * This is not a durable queue or production service. The caller must supply an
 * authenticated principal from a trusted identity boundary; matching an envelope
 * field alone is not authentication. Registered adapter callbacks are trusted
 * application code and are not sandboxed by this runtime.
 */
export function createDispatcher({ adapters = [], clock = () => new Date() } = {}) {
  const registry = new Map();
  const idempotency = new Map();

  for (const adapter of adapters) {
    if (!adapter || typeof adapter.taskType !== "string" || !adapter.taskType) {
      throw new TypeError("adapter.taskType is required");
    }
    if (registry.has(adapter.taskType)) {
      throw new Error(`duplicate_adapter:${adapter.taskType}`);
    }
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
          errors: validation.errors
        };
      }

      if (typeof authenticatedPrincipalId !== "string" ||
          authenticatedPrincipalId.length === 0 ||
          authenticatedPrincipalId !== envelope.actor.principal_id) {
        return makeResult(envelope, "REJECTED", {
          errors: [{ code: "actor_authentication_mismatch" }]
        });
      }

      if (envelope.mode === "live") {
        return makeResult(envelope, "REJECTED", {
          errors: [{ code: "live_execution_disabled" }]
        });
      }

      const adapter = registry.get(envelope.task_type);
      if (!adapter) {
        return makeResult(envelope, "REJECTED", {
          errors: [{ code: "adapter_not_registered", task_type: envelope.task_type }]
        });
      }

      const policy = evaluateTaskPolicy(envelope, adapter);
      if (!policy.allowed) {
        return makeResult(envelope, "REJECTED", {
          policy,
          errors: policy.reasons.map(code => ({ code }))
        });
      }

      const idempotencyKey = `${envelope.actor.principal_id}:${envelope.idempotency_key}`;
      if (idempotency.has(idempotencyKey)) {
        return {
          ...idempotency.get(idempotencyKey),
          duplicate: true
        };
      }

      const startedAt = clock().toISOString();
      let result;
      try {
        const output = await adapter.simulate(freezeCopy(envelope.payload), Object.freeze({
          taskId: envelope.task_id,
          taskType: envelope.task_type,
          mode: envelope.mode,
          actorId: envelope.actor.principal_id,
          startedAt
        }));
        result = {
          ...makeResult(envelope, "SUCCEEDED", {
            started_at: startedAt,
            output: output === undefined ? null : output,
            adapter: { id: adapter.taskType, version: adapter.version ?? "0.1.0" }
          }),
          completed_at: clock().toISOString()
        };
      } catch (error) {
        result = {
          ...makeResult(envelope, "FAILED", {
            started_at: startedAt,
            error: {
              code: "simulation_failed",
              message: error instanceof Error ? error.message : "Unknown simulation error"
            },
            adapter: { id: adapter.taskType, version: adapter.version ?? "0.1.0" }
          }),
          completed_at: clock().toISOString()
        };
      }

      idempotency.set(idempotencyKey, result);
      return result;
    }
  });
}
