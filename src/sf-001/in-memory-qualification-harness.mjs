import { createHash } from "node:crypto";

function canonical(value) {
  if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number" && Number.isFinite(value)) return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}`;
  }
  throw new TypeError("record must contain JSON values only");
}

function digest(value) {
  return createHash("sha256").update(canonical(value), "utf8").digest("hex");
}

export function createInMemoryQualificationHarness() {
  const records = new Map();
  let nextSequence = 1;

  return Object.freeze({
    backend: "in-memory-reference-only",
    async append(requestId, value) {
      if (typeof requestId !== "string" || requestId.length === 0) throw new TypeError("requestId is required");
      const valueDigest = digest(value);
      const prior = records.get(requestId);
      if (prior) {
        if (prior.digest !== valueDigest) {
          return { status: "conflict", request_id: requestId, sequence: prior.sequence };
        }
        return { status: "duplicate", request_id: requestId, sequence: prior.sequence };
      }
      const entry = { request_id: requestId, sequence: nextSequence++, digest: valueDigest, value: structuredClone(value) };
      records.set(requestId, entry);
      return { status: "appended", request_id: requestId, sequence: entry.sequence };
    },
    async read(requestId) {
      const entry = records.get(requestId);
      return entry ? structuredClone(entry) : null;
    },
    async snapshot() {
      return [...records.values()].map((entry) => structuredClone(entry));
    },
    async restore(snapshot) {
      if (!Array.isArray(snapshot)) throw new TypeError("snapshot must be an array");
      records.clear();
      nextSequence = 1;
      for (const entry of snapshot) {
        if (!entry || typeof entry.request_id !== "string" || entry.digest !== digest(entry.value) ||
            !Number.isSafeInteger(entry.sequence) || entry.sequence < 1 || records.has(entry.request_id)) {
          throw new Error("snapshot integrity validation failed");
        }
        records.set(entry.request_id, structuredClone(entry));
        nextSequence = Math.max(nextSequence, entry.sequence + 1);
      }
      return { restored_records: records.size, backend: "in-memory-reference-only" };
    },
    async count() {
      return records.size;
    }
  });
}
