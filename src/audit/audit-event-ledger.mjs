import { createHash } from "node:crypto";

const SECRET_KEY = /(?:password|passwd|secret|token|credential|authorization|api[_-]?key|private[_-]?key)/i;
const MAX_PAYLOAD_BYTES = 16 * 1024;
const MAX_PAYLOAD_DEPTH = 8;
const MAX_STRING_LENGTH = 4096;

export function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  const keys = Object.keys(value).sort();
  return "{" + keys.map((key) => JSON.stringify(key) + ":" + canonicalJson(value[key])).join(",") + "}";
}

export function auditPayloadDigest(payload) {
  return "sha256:" + createHash("sha256").update(canonicalJson(payload), "utf8").digest("hex");
}

function assertSafePayload(value, depth = 0) {
  if (depth > MAX_PAYLOAD_DEPTH) throw new Error("AUDIT_PAYLOAD_DEPTH_EXCEEDED");
  if (typeof value === "string" && value.length > MAX_STRING_LENGTH) throw new Error("AUDIT_PAYLOAD_STRING_TOO_LONG");
  if (Array.isArray(value)) {
    for (const item of value) assertSafePayload(item, depth + 1);
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      if (SECRET_KEY.test(key)) throw new Error("AUDIT_SENSITIVE_FIELD_REJECTED");
      assertSafePayload(item, depth + 1);
    }
  }
}

function aggregateKey(event) {
  return event.task_id ? event.project_id + ":" + event.task_id : event.project_id;
}

export function createAuditEventLedger({ validateEvent, maxEvents = 10000 }) {
  if (typeof validateEvent !== "function") throw new TypeError("validateEvent must be a function");
  if (!Number.isInteger(maxEvents) || maxEvents < 1 || maxEvents > 100000) {
    throw new RangeError("maxEvents must be an integer from 1 to 100000");
  }

  const events = [];
  const byId = new Map();
  const aggregateVersions = new Map();

  function append(input) {
    let event;
    try {
      event = JSON.parse(JSON.stringify(input));
    } catch {
      throw new Error("AUDIT_EVENT_NOT_JSON_SERIALIZABLE");
    }
    if (!event || typeof event !== "object" || Array.isArray(event)) throw new Error("AUDIT_EVENT_INVALID");
    if (!validateEvent(event)) throw new Error("AUDIT_EVENT_SCHEMA_INVALID");
    assertSafePayload(event.event_payload);
    if (Buffer.byteLength(canonicalJson(event.event_payload), "utf8") > MAX_PAYLOAD_BYTES) {
      throw new Error("AUDIT_PAYLOAD_TOO_LARGE");
    }
    if (event.payload_digest !== auditPayloadDigest(event.event_payload)) {
      throw new Error("AUDIT_PAYLOAD_DIGEST_MISMATCH");
    }

    const canonicalEvent = canonicalJson(event);
    const prior = byId.get(event.event_id);
    if (prior) {
      if (prior.canonical === canonicalEvent) {
        return { accepted: false, replayed: true, event: structuredClone(prior.event), ledger_size: events.length };
      }
      throw new Error("AUDIT_EVENT_ID_CONFLICT");
    }
    if (events.length >= maxEvents) throw new Error("AUDIT_LEDGER_CAPACITY_REACHED");

    const expectedSequence = events.length + 1;
    if (event.sequence !== expectedSequence) throw new Error("AUDIT_SEQUENCE_CONFLICT");

    const key = aggregateKey(event);
    const expectedVersion = (aggregateVersions.get(key) ?? 0) + 1;
    if (event.aggregate_version !== expectedVersion) throw new Error("AUDIT_AGGREGATE_VERSION_CONFLICT");

    events.push(event);
    byId.set(event.event_id, { canonical: canonicalEvent, event });
    aggregateVersions.set(key, expectedVersion);
    return { accepted: true, replayed: false, event: structuredClone(event), ledger_size: events.length };
  }

  return Object.freeze({
    append,
    list: () => events.map((event) => structuredClone(event)),
    get size() { return events.length; },
    aggregateVersion: (projectId, taskId) => aggregateVersions.get(taskId ? projectId + ":" + taskId : projectId) ?? 0
  });
}
