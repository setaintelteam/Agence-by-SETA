import { inspectTaskRecovery } from "./recovery-inspector.mjs";

/**
 * Build a read-only recovery queue from all task coordination events.
 * The scan never mutates the ledger or redispatches work.
 */
export async function inspectRecoveryLedger({ auditStore } = {}) {
  if (!auditStore || typeof auditStore.list !== "function" ||
      typeof auditStore.getById !== "function") {
    return Object.freeze({ status: "INVALID_REQUEST", automatic_action: "NONE", safe_to_redispatch: false,
      error: "audit_store_list_and_getById_required", items: [] });
  }

  let events;
  try {
    events = await auditStore.list();
  } catch (error) {
    return Object.freeze({ status: "LEDGER_READ_FAILURE", automatic_action: "NONE", safe_to_redispatch: false,
      error: error instanceof Error ? error.message : "unknown", items: [] });
  }

  let integrity = { available: false, valid: null };
  if (typeof auditStore.verifyChain === "function") {
    try {
      integrity = await auditStore.verifyChain();
    } catch (error) {
      return Object.freeze({ status: "LEDGER_INTEGRITY_UNVERIFIED", automatic_action: "NONE",
        safe_to_redispatch: false, error: error instanceof Error ? error.message : "unknown", items: [] });
    }
    if (!integrity?.valid) {
      return Object.freeze({ status: "LEDGER_INTEGRITY_FAILURE", automatic_action: "NONE",
        safe_to_redispatch: false, integrity, items: [] });
    }
  }

  const groups = new Map();
  let unclassifiedEventCount = 0;
  for (const event of events) {
    const key = event?.idempotency_key;
    const match = typeof key === "string" ? key.match(/^task:([^:]+):(.+):(accepted|terminal)$/) : null;
    if (!match || !event?.record?.event_type?.startsWith("agence.task.")) {
      if (event?.record?.event_type?.startsWith("agence.task.")) unclassifiedEventCount += 1;
      continue;
    }
    const [, actorId, idempotencyKey, kind] = match;
    const groupKey = `${actorId}:${idempotencyKey}`;
    if (!groups.has(groupKey)) groups.set(groupKey, { actorId, idempotencyKey, accepted: null, terminal: null });
    const group = groups.get(groupKey);
    if (group[kind]) {
      group.duplicate = true;
    } else {
      group[kind] = event;
    }
  }

  const items = [];
  for (const group of groups.values()) {
    if (group.duplicate) {
      items.push(Object.freeze({
        status: "DUPLICATE_COORDINATION_EVENT",
        automatic_action: "NONE",
        safe_to_redispatch: false,
        actor_id: group.actorId,
        idempotency_key: group.idempotencyKey,
        recovery: "MANUAL_LEDGER_REVIEW_REQUIRED"
      }));
      continue;
    }
    const records = new Map();
    if (group.accepted) records.set(`task:${group.actorId}:${group.idempotencyKey}:accepted`, group.accepted);
    if (group.terminal) records.set(`task:${group.actorId}:${group.idempotencyKey}:terminal`, group.terminal);
    const taskId = group.accepted?.record?.task_id ?? group.terminal?.record?.task_id;
    const fingerprint = group.accepted?.record?.request_fingerprint ?? group.terminal?.record?.request_fingerprint;
    const scopedStore = {
      async getById(key) { return records.get(key) ?? null; },
      async verifyChain() { return integrity; }
    };
    const item = await inspectTaskRecovery({
      auditStore: scopedStore,
      actorId: group.actorId,
      idempotencyKey: group.idempotencyKey,
      taskId,
      requestFingerprint: fingerprint
    });
    items.push(item);
  }

  const counts = {};
  for (const item of items) counts[item.status] = (counts[item.status] ?? 0) + 1;
  return Object.freeze({
    status: "INSPECTION_COMPLETE",
    automatic_action: "NONE",
    safe_to_redispatch: false,
    integrity,
    event_count: events.length,
    task_count: items.length,
    unclassified_task_event_count: unclassifiedEventCount,
    counts: Object.freeze(counts),
    items: Object.freeze(items)
  });
}
