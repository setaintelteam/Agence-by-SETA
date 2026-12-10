import { validateTaskEnvelope } from "../task-envelope/validate.mjs";
import { evaluateCapabilityRequest } from "./evaluate-capabilities.mjs";

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function deny(reason, details = {}) {
  return { decision: "DENY", reason, ...details };
}

/**
 * Resolve a validated task envelope against trusted principal, registry, resource,
 * and grant data. Envelope identity and approval claims are never treated as proof.
 * This adapter does not dispatch work or authorize live execution.
 */
export function evaluateTaskEnvelopeAuthorization(input) {
  if (!isRecord(input)) return deny("invalid_authorization_adapter_input");
  const {
    envelope,
    trustedPrincipal,
    operationEntry,
    resource,
    grants,
    trustedIssuers,
    now
  } = input;

  const validation = validateTaskEnvelope(envelope);
  if (!validation.valid) return deny("invalid_task_envelope", { validation_errors: validation.errors });

  if (!isRecord(trustedPrincipal) ||
      typeof trustedPrincipal.principal_id !== "string" ||
      trustedPrincipal.principal_id !== envelope.actor.principal_id) {
    return deny("principal_binding_mismatch");
  }

  if (!isRecord(operationEntry) ||
      operationEntry.status !== "enabled" ||
      operationEntry.operation_id !== envelope.task_type ||
      !Array.isArray(operationEntry.required_capabilities) ||
      !Array.isArray(operationEntry.allowed_modes) ||
      !Array.isArray(operationEntry.resource_scope)) {
    return deny("operation_not_registered_or_enabled");
  }

  if (Array.isArray(envelope.requested_capabilities) &&
      envelope.requested_capabilities.some((capability) =>
        !operationEntry.required_capabilities.includes(capability))) {
    return deny("requested_capability_not_registered");
  }

  if (!isRecord(resource) || !operationEntry.resource_scope.includes(resource.resource_type)) {
    return deny("resource_scope_not_registered");
  }

  if (envelope.authorization.decision === "DENY") {
    return deny("envelope_explicitly_denied");
  }

  const result = evaluateCapabilityRequest({
    principal: trustedPrincipal,
    operation: operationEntry,
    resource,
    mode: envelope.mode,
    now,
    grants,
    trustedIssuers
  });

  return {
    ...result,
    task_id: envelope.task_id,
    envelope_version: envelope.envelope_version
  };
}
