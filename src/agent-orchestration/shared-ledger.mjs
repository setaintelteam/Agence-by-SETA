export function createInMemorySharedLedger() {
  const events = [];
  const claims = new Map();
  return {
    async claim(idempotencyKey, taskId) {
      if (typeof idempotencyKey !== "string" || !idempotencyKey || typeof taskId !== "string" || !taskId) {
        throw new TypeError("ledger_claim_requires_key_and_task_id");
      }
      const existing = claims.get(idempotencyKey);
      if (existing) return { accepted: false, replay: existing === taskId, reason: existing === taskId ? "idempotency_already_claimed" : "idempotency_conflict", task_id: existing };
      claims.set(idempotencyKey, taskId);
      events.push({ type: "idempotency.claimed", idempotency_key: idempotencyKey, task_id: taskId });
      return { accepted: true, replay: false, task_id: taskId };
    },
    async append(event) {
      if (!event || typeof event !== "object" || typeof event.type !== "string") throw new TypeError("ledger_event_invalid");
      events.push(structuredClone(event));
      return { sequence: events.length };
    },
    snapshot() {
      return structuredClone(events);
    }
  };
}

// Production implementations must make claim() atomic across workers/processes.
// This wrapper does not itself provide persistence, locking, or transaction guarantees.
export function createSharedLedgerAdapter({ append, claim }) {
  if (typeof append !== "function" || typeof claim !== "function") throw new TypeError("durable_ledger_append_and_claim_required");
  return {
    append: (event) => append(event),
    claim: (key, taskId) => claim(key, taskId)
  };
}
