/**
 * Ephemeral SF-001 authorization-ledger reference adapter.
 *
 * This is a process-local conformance aid, NOT a storage backend:
 * it provides no durability, cross-process atomicity, tenant authentication,
 * cryptographic integrity, backup, replication, or production guarantees.
 */
const CURSOR_PREFIX = "memory-cursor:v1:";
const MAX_PAGE_SIZE = 100;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requireText(value, label) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new TypeError(`${label} must be a non-empty string`);
  }
  return value;
}

function clone(value) {
  return structuredClone(value);
}

function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

function validateEvent(event) {
  if (!isRecord(event)) throw new TypeError("event must be an object");
  requireText(event.event_id, "event.event_id");
  requireText(event.audit_correlation_id, "event.audit_correlation_id");
  if (event.event_version !== "1.0.0") {
    throw new TypeError("event.event_version must be 1.0.0");
  }
  if (event.event_type !== "authorization_decision_recorded") {
    throw new TypeError("unsupported authorization event_type");
  }
  if (event.execution_authorized !== false) {
    throw new TypeError("execution_authorized must be false");
  }
  if (!["allow", "deny"].includes(event.decision)) {
    throw new TypeError("event.decision must be allow or deny");
  }
}

function parseCursor(cursor) {
  if (cursor === undefined || cursor === null) return 0;
  if (typeof cursor !== "string" || !cursor.startsWith(CURSOR_PREFIX)) {
    throw new TypeError("cursor is invalid for the memory reference adapter");
  }
  const offsetText = cursor.slice(CURSOR_PREFIX.length);
  if (!/^(0|[1-9][0-9]*)$/.test(offsetText)) {
    throw new TypeError("cursor offset is malformed");
  }
  const offset = Number(offsetText);
  if (!Number.isSafeInteger(offset)) throw new TypeError("cursor offset is out of range");
  return offset;
}

/**
 * Create an isolated in-memory reference ledger for tests and simulations.
 * Namespace is supplied separately from event data and is required on every call.
 */
export function createMemoryAuthorizationLedger() {
  const namespaces = new Map();

  function getNamespace(namespace) {
    requireText(namespace, "namespace");
    if (!namespaces.has(namespace)) namespaces.set(namespace, []);
    return namespaces.get(namespace);
  }

  return Object.freeze({
    backend: "memory-reference",

    appendAuthorizationEvent(namespace, event) {
      validateEvent(event);
      const events = getNamespace(namespace);
      if (events.some((entry) => entry.event.event_id === event.event_id)) {
        throw new Error("duplicate_event_id");
      }

      const stored = deepFreeze(clone(event));
      const sequence = events.length + 1;
      events.push({ sequence, event: stored });

      return Object.freeze({
        backend: "memory-reference",
        commit_boundary: "process-memory",
        durable: false,
        namespace,
        event_id: stored.event_id,
        event_version: stored.event_version,
        sequence
      });
    },

    readAuthorizationEvents({ namespace, correlationId, limit = 50, cursor } = {}) {
      requireText(namespace, "namespace");
      if (correlationId !== undefined) requireText(correlationId, "correlationId");
      if (!Number.isInteger(limit) || limit < 1 || limit > MAX_PAGE_SIZE) {
        throw new TypeError(`limit must be an integer from 1 to ${MAX_PAGE_SIZE}`);
      }

      const events = namespaces.get(namespace) ?? [];
      const filtered = correlationId === undefined
        ? events
        : events.filter(({ event }) => event.audit_correlation_id === correlationId);
      const offset = parseCursor(cursor);
      if (offset > filtered.length) throw new TypeError("cursor offset exceeds result set");

      const page = filtered.slice(offset, offset + limit);
      const nextOffset = offset + page.length;
      return {
        events: page.map(({ event }) => clone(event)),
        nextCursor: nextOffset < filtered.length ? `${CURSOR_PREFIX}${nextOffset}` : null
      };
    }
  });
}
