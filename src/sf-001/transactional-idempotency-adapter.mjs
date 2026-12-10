/**
 * SF-001 transactional idempotency + audit adapter boundary.
 *
 * This module validates the application contract and delegates the actual
 * transaction to a backend adapter. It does NOT implement storage, locking,
 * durability, atomicity, or crash recovery. Those guarantees must be proven
 * by each backend through its own conformance and failure-injection suite.
 */

const transitions = Object.freeze({
  claim_created: ["unseen", "in_progress"],
  claim_reused_in_progress: ["in_progress", "in_progress"],
  completed: ["in_progress", "completed"],
  outcome_unknown: ["in_progress", "outcome_unknown"],
  reconciled_completed: ["outcome_unknown", "completed"],
  reconciled_failed_retryable: ["outcome_unknown", "failed_retryable"],
  manual_review: ["outcome_unknown", "manual_review"]
});

function requireText(value, label) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new TypeError(`${label} must be a non-empty string`);
  }
  return value;
}

function validateCommand(command, event) {
  if (!command || typeof command !== "object") throw new TypeError("command is required");
  if (!event || typeof event !== "object") throw new TypeError("auditEvent is required");

  requireText(command.operationId, "operationId");
  requireText(command.namespaceId, "namespaceId");
  requireText(command.idempotencyKeyDigest, "idempotencyKeyDigest");
  requireText(command.requestFingerprint, "requestFingerprint");
  requireText(command.transition, "transition");
  requireText(command.priorState, "priorState");
  requireText(command.state, "state");
  requireText(command.auditCorrelationId, "auditCorrelationId");

  const pair = transitions[command.transition];
  if (!pair || pair[0] !== command.priorState || pair[1] !== command.state) {
    throw new TypeError("command transition and states are inconsistent");
  }
  if (event.event_type !== "idempotency_lifecycle_transition_recorded" ||
      event.execution_authorized !== false ||
      event.namespace_id !== command.namespaceId ||
      event.idempotency_key_digest !== command.idempotencyKeyDigest ||
      event.request_fingerprint !== command.requestFingerprint ||
      event.transition !== command.transition ||
      event.prior_state !== command.priorState ||
      event.state !== command.state ||
      event.audit_correlation_id !== command.auditCorrelationId) {
    throw new TypeError("auditEvent does not describe the supplied idempotency mutation");
  }
}

function validateReceipt(receipt) {
  if (!receipt || typeof receipt !== "object") {
    throw new TypeError("adapter must return a transaction outcome");
  }
  if (receipt.status === "committed") {
    requireText(receipt.transactionId, "receipt.transactionId");
    if (receipt.atomic !== true || receipt.durable !== true) {
      throw new TypeError("committed receipt must explicitly assert atomic and durable guarantees");
    }
    return Object.freeze({ ...receipt });
  }
  if (receipt.status === "outcome_unknown") {
    requireText(receipt.operationId, "receipt.operationId");
    return Object.freeze({ ...receipt });
  }
  if (receipt.status === "rejected") {
    requireText(receipt.code, "receipt.code");
    if (receipt.noSideEffects !== true) {
      throw new TypeError("rejected receipt must prove no side effects occurred");
    }
    return Object.freeze({ ...receipt });
  }
  throw new TypeError("unsupported adapter transaction status");
}

/**
 * Submit one logical state mutation and its corresponding audit event.
 *
 * Required backend method:
 *   adapter.commitLifecycleTransition({ operationId, idempotencyMutation,
 *     auditEvent })
 *
 * Backend contract: atomically and durably commit BOTH records, or return
 * outcome_unknown when commit status cannot be established. A backend must
 * never return rejected unless it can prove no side effect occurred.
 */
export async function commitIdempotencyLifecycleTransition(adapter, input = {}) {
  const { command, auditEvent } = input;
  validateCommand(command, auditEvent);
  if (!adapter || typeof adapter.commitLifecycleTransition !== "function") {
    throw new TypeError("adapter.commitLifecycleTransition must be a function");
  }

  const receipt = await adapter.commitLifecycleTransition({
    operationId: command.operationId,
    idempotencyMutation: Object.freeze({
      namespaceId: command.namespaceId,
      idempotencyKeyDigest: command.idempotencyKeyDigest,
      requestFingerprint: command.requestFingerprint,
      transition: command.transition,
      priorState: command.priorState,
      state: command.state,
      auditCorrelationId: command.auditCorrelationId
    }),
    auditEvent
  });

  return validateReceipt(receipt);
}
