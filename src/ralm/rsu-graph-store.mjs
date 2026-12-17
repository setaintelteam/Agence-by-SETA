import { createHash } from "node:crypto";

function canonical(value) {
  if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new TypeError("RSU values must contain only finite numbers");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (typeof value === "object") {
    const keys = Object.keys(value).sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}`;
  }
  throw new TypeError("RSU values must be JSON-compatible");
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function scopeKey(scope) {
  return `${scope.scope_type}:${scope.scope_id}`;
}

export function canonicalizeRsu(record) {
  return canonical(record);
}

export function digestRsu(record) {
  return createHash("sha256").update(canonicalizeRsu(record)).digest("hex");
}

export class RsuGraphStore {
  #records = new Map();
  #edges = new Map();
  #validate;
  #maxRecords;
  #maxBytes;

  constructor({ validate, maxRecords = 10_000, maxBytes = 64 * 1024 } = {}) {
    if (typeof validate !== "function") throw new TypeError("validate callback is required");
    if (!Number.isSafeInteger(maxRecords) || maxRecords < 1 || maxRecords > 100_000) throw new RangeError("maxRecords must be between 1 and 100000");
    if (!Number.isSafeInteger(maxBytes) || maxBytes < 256 || maxBytes > 1_048_576) throw new RangeError("maxBytes must be between 256 and 1048576");
    this.#validate = validate;
    this.#maxRecords = maxRecords;
    this.#maxBytes = maxBytes;
  }

  insert(record) {
    if (!this.#validate(record)) throw new TypeError("RSU schema validation failed");
    let raw;
    try { raw = JSON.stringify(record); } catch { throw new TypeError("RSU record must be acyclic JSON data"); }
    if (typeof raw !== "string") throw new TypeError("RSU record must be JSON serializable");
    const rawBytes = Buffer.byteLength(raw, "utf8");
    if (rawBytes > this.#maxBytes) throw new RangeError("RSU exceeds configured byte limit");
    const serialized = canonicalizeRsu(record);
    const bytes = Buffer.byteLength(serialized, "utf8");
    if (bytes > this.#maxBytes) throw new RangeError("RSU exceeds configured byte limit");
    if (bytes > this.#maxBytes) throw new RangeError("RSU exceeds configured byte limit");
    if (this.#records.has(record.rsu_id)) throw new Error("RSU identifier already exists");
    if (this.#records.size >= this.#maxRecords) throw new RangeError("RSU graph record quota reached");
    const scope = scopeKey(record.scope);
    const stored = clone(record);
    const digest = digestRsu(stored);
    this.#records.set(record.rsu_id, { record: stored, scope, digest, bytes });
    if (record.kind === "relation") {
      const { subject_id, object_id } = record.payload;
      const subject = this.#records.get(subject_id);
      const object = this.#records.get(object_id);
      if (!subject || !object || subject.scope !== scope || object.scope !== scope) {
        this.#records.delete(record.rsu_id);
        throw new Error("relation endpoints must exist in the same scope");
      }
      this.#edges.set(record.rsu_id, { subject_id, object_id, predicate: record.payload.predicate });
    }
    return Object.freeze({ rsu_id: record.rsu_id, digest, bytes, scope });
  }

  get(rsuId, scope) {
    const item = this.#records.get(rsuId);
    if (!item || item.scope !== scopeKey(scope)) return null;
    return clone(item.record);
  }

  list(scope, { kind, limit = 100 } = {}) {
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 1000) throw new RangeError("limit must be between 1 and 1000");
    const key = scopeKey(scope);
    const output = [];
    for (const item of this.#records.values()) {
      if (item.scope === key && (!kind || item.record.kind === kind)) {
        output.push(clone(item.record));
        if (output.length >= limit) break;
      }
    }
    return output;
  }

  related(rsuId, scope, { direction = "both", predicate } = {}) {
    if (!["in", "out", "both"].includes(direction)) throw new RangeError("direction must be in, out or both");
    const key = scopeKey(scope);
    const node = this.#records.get(rsuId);
    if (!node || node.scope !== key) return [];
    const matches = [];
    for (const [edgeId, edge] of this.#edges) {
      if (predicate && edge.predicate !== predicate) continue;
      const outgoing = edge.subject_id === rsuId && direction !== "in";
      const incoming = edge.object_id === rsuId && direction !== "out";
      if (outgoing || incoming) matches.push(this.get(edgeId, scope));
    }
    return matches;
  }

  delete(rsuId, scope) {
    const key = scopeKey(scope);
    const item = this.#records.get(rsuId);
    if (!item || item.scope !== key) return false;
    this.#records.delete(rsuId);
    this.#edges.delete(rsuId);
    for (const [edgeId, edge] of this.#edges) {
      if (edge.subject_id === rsuId || edge.object_id === rsuId) {
        this.#edges.delete(edgeId);
        this.#records.delete(edgeId);
      }
    }
    return true;
  }

  get size() {
    return this.#records.size;
  }
}
