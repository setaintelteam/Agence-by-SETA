/**
 * Process-local SF-001 idempotency lifecycle reference model.
 *
 * Conformance aid only. This Map-backed model is synchronous within one JS
 * process; it does NOT provide distributed atomicity, durable claims, secure
 * ownership tokens, restart recovery, provider exactly-once behavior, or
 * production replay protection. Fingerprints are supplied by the caller;
 * canonicalization and fingerprint trust are intentionally out of scope.
 */
function requireText(value, label) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new TypeError(`${label} must be a non-empty string`);
  }
  return value;
}

function clone(value) {
  return structuredClone(value);
}

function keyFor(namespace, idempotencyKey) {
  requireText(namespace, "namespace");
  requireText(idempotencyKey, "idempotencyKey");
  return JSON.stringify([namespace, idempotencyKey]);
}

function requireMatchingFingerprint(record, fingerprint) {
  requireText(fingerprint, "requestFingerprint");
  if (record.requestFingerprint !== fingerprint) {
    const error = new Error("idempotency_key_conflict");
    error.code = "IDEMPOTENCY_KEY_CONFLICT";
    throw error;
  }
}

function snapshot(record) {
  return Object.freeze({
    namespace: record.namespace,
    idempotencyKey: record.idempotencyKey,
    requestFingerprint: record.requestFingerprint,
    state: record.state,
    claimId: record.claimId,
    result: record.state === "completed" ? clone(record.result) : undefined,
    failure: record.failure === undefined ? undefined : clone(record.failure),
    evidenceRef: record.evidenceRef
  });
}

/**
 * Create an isolated process-memory lifecycle model for tests and simulation.
 * Claims are scoped by namespace + idempotency key. No expiry is implemented.
 */
export function createMemoryIdempotencyReference() {
  const records = new Map();
  let nextClaimNumber = 1;

  function ownedRecord(namespace, idempotencyKey, claimId) {
    const record = records.get(keyFor(namespace, idempotencyKey));
    if (!record) throw new Error("idempotency_record_not_found");
    if (record.claimId !== claimId) throw new Error("claim_owner_mismatch");
    if (record.state !== "in_progress") throw new Error("claim_not_in_progress");
    return record;
  }

  return Object.freeze({
    backend: "memory-idempotency-reference",

    claim({ namespace, idempotencyKey, requestFingerprint } = {}) {
      const storageKey = keyFor(namespace, idempotencyKey);
      requireText(requestFingerprint, "requestFingerprint");
      const existing = records.get(storageKey);

      if (existing) {
        requireMatchingFingerprint(existing, requestFingerprint);
        if (existing.state === "completed") {
          return Object.freeze({ disposition: "replay", record: snapshot(existing) });
        }
        if (existing.state === "in_progress") {
          return Object.freeze({ disposition: "in_progress", record: snapshot(existing) });
        }
        if (existing.state === "outcome_unknown") {
          return Object.freeze({ disposition: "outcome_unknown", record: snapshot(existing) });
        }
        if (existing.state === "manual_review") {
          return Object.freeze({ disposition: "manual_review", record: snapshot(existing) });
        }
        if (existing.state !== "failed_retryable") {
          throw new Error("unsupported_idempotency_state");
        }
      }

      const record = {
        namespace,
        idempotencyKey,
        requestFingerprint,
        state: "in_progress",
        claimId: `memory-claim-${nextClaimNumber++}`,
        result: undefined,
        failure: undefined,
        evidenceRef: undefined
      };
      records.set(storageKey, record);
      return Object.freeze({ disposition: "owner", record: snapshot(record) });
    },

    complete({ namespace, idempotencyKey, claimId, result, evidenceRef } = {}) {
      const record = ownedRecord(namespace, idempotencyKey, claimId);
      if (result === undefined) throw new TypeError("result is required");
      if (evidenceRef !== undefined) requireText(evidenceRef, "evidenceRef");
      record.result = clone(result);
      record.evidenceRef = evidenceRef;
      record.state = "completed";
      return snapshot(record);
    },

    markOutcomeUnknown({ namespace, idempotencyKey, claimId, reason, providerReference } = {}) {
      const record = ownedRecord(namespace, idempotencyKey, claimId);
      requireText(reason, "reason");
      if (providerReference !== undefined) requireText(providerReference, "providerReference");
      record.failure = { reason, providerReference };
      record.state = "outcome_unknown";
      return snapshot(record);
    },

    resolveOutcomeUnknown({
      namespace, idempotencyKey, requestFingerprint, resolution, result,
      failure, evidenceRef
    } = {}) {
      const record = records.get(keyFor(namespace, idempotencyKey));
      if (!record) throw new Error("idempotency_record_not_found");
      requireMatchingFingerprint(record, requestFingerprint);
      if (record.state !== "outcome_unknown") {
        throw new Error("outcome_not_unknown");
      }
      if (!["completed", "failed_retryable", "manual_review"].includes(resolution)) {
        throw new TypeError("resolution must be completed, failed_retryable, or manual_review");
      }
      if (resolution === "completed") {
        if (result === undefined) throw new TypeError("result is required for completed resolution");
        if (evidenceRef !== undefined) requireText(evidenceRef, "evidenceRef");
        record.result = clone(result);
        record.evidenceRef = evidenceRef;
        record.failure = undefined;
      } else {
        if (resolution === "failed_retryable") {
          requireText(failure?.reason, "failure.reason");
          record.failure = clone(failure);
        } else {
          requireText(failure?.reason, "failure.reason");
          record.failure = clone(failure);
        }
      }
      record.state = resolution;
      return snapshot(record);
    },

    inspect({ namespace, idempotencyKey } = {}) {
      const record = records.get(keyFor(namespace, idempotencyKey));
      return record ? snapshot(record) : null;
    }
  });
}
