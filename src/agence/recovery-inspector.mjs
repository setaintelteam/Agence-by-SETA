/**
 * Read-only recovery inspection for persistent Agence task claims.
 * This module never dispatches, retries, repairs, or mutates ledger events.
 */

function result(status, fields = {}) {
  return Object.freeze({
    status,
    automatic_action: "NONE",
    safe_to_redispatch: false,
    ...fields
  });
}

function validKeyPart(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function matches(record, { taskId, actorId, requestFingerprint }) {
  return record && record.task_id === taskId &&
    record.actor_id === actorId &&
    record.request_fingerprint === requestFingerprint;
}

/**
 * Inspect one task's accepted/terminal event pair.
 * auditStore must expose getById; verifyChain is used when available.
 */
export async function inspectTaskRecovery({
  auditStore,
  actorId,
  idempotencyKey,
  taskId,
  requestFingerprint
} = {}) {
  if (!auditStore || typeof auditStore.getById !== "function") {
    return result("INVALID_REQUEST", { error: "audit_store_getById_required" });
  }
  if (![actorId, idempotencyKey, taskId, requestFingerprint].every(validKeyPart)) {
    return result("INVALID_REQUEST", { error: "actor_id_idempotency_key_task_id_and_fingerprint_required" });
  }

  let integrity = { available: false, valid: null };
  if (typeof auditStore.verifyChain === "function") {
    try {
      integrity = await auditStore.verifyChain();
    } catch (error) {
      return result("LEDGER_INTEGRITY_UNVERIFIED", {
        error: "ledger_verification_threw",
        detail: error instanceof Error ? error.message : "unknown"
      });
    }
    if (!integrity?.valid) {
      return result("LEDGER_INTEGRITY_FAILURE", {
        integrity,
        error: integrity?.error ?? "ledger_chain_invalid"
      });
    }
  }

  const prefix = `task:${actorId}:${idempotencyKey}`;
  let accepted;
  let terminal;
  try {
    [accepted, terminal] = await Promise.all([
      auditStore.getById(`${prefix}:accepted`),
      auditStore.getById(`${prefix}:terminal`)
    ]);
  } catch (error) {
    return result("LEDGER_READ_FAILURE", {
      integrity,
      error: error instanceof Error ? error.message : "unknown"
    });
  }

  const acceptedRecord = accepted?.record;
  const terminalRecord = terminal?.record;

  if (!accepted && !terminal) {
    return result("NOT_FOUND", { integrity, task_id: taskId, actor_id: actorId });
  }

  if (accepted && acceptedRecord?.event_type !== "agence.task.accepted") {
    return result("QUARANTINED", {
      integrity,
      task_id: taskId,
      error: "accepted_key_contains_wrong_event_type"
    });
  }
  if (terminal && terminalRecord?.event_type !== "agence.task.terminal") {
    return result("QUARANTINED", {
      integrity,
      task_id: taskId,
      error: "terminal_key_contains_wrong_event_type"
    });
  }

  if (!accepted && terminal) {
    return result("ORPHANED_TERMINAL", {
      integrity,
      task_id: taskId,
      terminal_sequence: terminal.sequence,
      recovery: "MANUAL_LEDGER_REVIEW_REQUIRED"
    });
  }

  if (!matches(acceptedRecord, { taskId, actorId, requestFingerprint })) {
    return result("CLAIM_MISMATCH", {
      integrity,
      task_id: taskId,
      accepted_sequence: accepted.sequence,
      recovery: "VERIFY_REQUEST_AND_IDEMPOTENCY_KEY"
    });
  }

  if (!terminal) {
    return result("ACCEPTED_ONLY_INDETERMINATE", {
      integrity,
      task_id: taskId,
      accepted_sequence: accepted.sequence,
      recovery: "RECONCILE_EXTERNAL_DISPATCH_EVIDENCE",
      note: "The ledger cannot prove whether dispatch occurred."
    });
  }

  if (!matches(terminalRecord, { taskId, actorId, requestFingerprint })) {
    return result("TERMINAL_MISMATCH", {
      integrity,
      task_id: taskId,
      accepted_sequence: accepted.sequence,
      terminal_sequence: terminal.sequence,
      recovery: "MANUAL_LEDGER_REVIEW_REQUIRED"
    });
  }

  if (!terminalRecord.result || typeof terminalRecord.result.status !== "string") {
    return result("TERMINAL_RESULT_INVALID", {
      integrity,
      task_id: taskId,
      accepted_sequence: accepted.sequence,
      terminal_sequence: terminal.sequence,
      recovery: "MANUAL_LEDGER_REVIEW_REQUIRED"
    });
  }

  return result("TERMINAL_CONFIRMED", {
    integrity,
    task_id: taskId,
    actor_id: actorId,
    accepted_sequence: accepted.sequence,
    terminal_sequence: terminal.sequence,
    terminal_result: terminalRecord.result
  });
}
