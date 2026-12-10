import { createHash } from "node:crypto";

const FORMAT = "SF-001-LEDGER-001";
const VERSION = 1;

function isPlainRecord(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function normalizeJson(value, seen = new Set()) {
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new TypeError("ledger payload numbers must be finite");
    return Object.is(value, -0) ? 0 : value;
  }
  if (typeof value !== "object") throw new TypeError("ledger payload must contain JSON-compatible values only");
  if (seen.has(value)) throw new TypeError("ledger payload must not contain circular references");
  if (!Array.isArray(value) && !isPlainRecord(value)) throw new TypeError("ledger payload objects must be plain records");
  seen.add(value);
  let result;
  if (Array.isArray(value)) {
    result = value.map(item => normalizeJson(item, seen));
  } else {
    result = {};
    for (const key of Object.keys(value).sort()) {
      if (value[key] === undefined) throw new TypeError("ledger payload must not contain undefined values");
      result[key] = normalizeJson(value[key], seen);
    }
  }
  seen.delete(value);
  return result;
}

function canonicalJson(value) {
  return JSON.stringify(normalizeJson(value));
}

function sha256(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function entryBody(entry) {
  return {
    format: FORMAT,
    version: VERSION,
    sequence: entry.sequence,
    event_id: entry.event_id,
    recorded_at: entry.recorded_at,
    previous_hash: entry.previous_hash,
    payload: entry.payload
  };
}

function calculateEntryHash(entry) {
  return sha256(canonicalJson(entryBody(entry)));
}

function validateEntry(entry, expectedSequence, expectedPreviousHash) {
  const allowedFields = ["format", "version", "sequence", "event_id", "recorded_at", "previous_hash", "payload", "hash"];
  if (!isPlainRecord(entry) || Object.keys(entry).some(key => !allowedFields.includes(key)) ||
      allowedFields.some(key => !Object.hasOwn(entry, key)) ||
      entry.format !== FORMAT || entry.version !== VERSION ||
      !Number.isSafeInteger(entry.sequence) || entry.sequence !== expectedSequence ||
      typeof entry.event_id !== "string" || entry.event_id.length === 0 ||
      typeof entry.recorded_at !== "string" || Number.isNaN(Date.parse(entry.recorded_at)) ||
      entry.previous_hash !== expectedPreviousHash || typeof entry.hash !== "string") {
    throw new Error(`invalid ledger entry at sequence ${expectedSequence}`);
  }
  const payload = normalizeJson(entry.payload);
  if (canonicalJson(payload) !== canonicalJson(entry.payload)) throw new Error("ledger payload is not canonical JSON");
  if (calculateEntryHash(entry) !== entry.hash) throw new Error(`ledger hash mismatch at sequence ${expectedSequence}`);
  return { ...entry, payload };
}

function assertStore(store) {
  if (!store || typeof store.readEntries !== "function" || typeof store.appendEntry !== "function") {
    throw new TypeError("store must implement readEntries() and atomic appendEntry(entry)");
  }
}

/**
 * Storage-agnostic append-only SF-001 integrity ledger.
 * The injected store must make appendEntry atomic. This instance serializes its
 * own calls; it does not coordinate multiple processes or ledger instances.
 */
export function createSf001Ledger({ store, clock = () => new Date() }) {
  assertStore(store);
  if (typeof clock !== "function") throw new TypeError("clock must be a function");
  let queue = Promise.resolve();

  function serialize(operation) {
    const result = queue.then(operation);
    queue = result.catch(() => {});
    return result;
  }

  async function loadAndVerify() {
    const entries = await store.readEntries();
    if (!Array.isArray(entries)) throw new Error("ledger store readEntries() must return an array");
    let previousHash = "0".repeat(64);
    const verified = [];
    const eventIds = new Map();
    for (let index = 0; index < entries.length; index += 1) {
      const entry = validateEntry(entries[index], index + 1, previousHash);
      if (eventIds.has(entry.event_id)) throw new Error(`duplicate event_id in ledger: ${entry.event_id}`);
      eventIds.set(entry.event_id, entry.hash);
      verified.push(entry);
      previousHash = entry.hash;
    }
    return verified;
  }

  return Object.freeze({
    async append({ event_id, payload }) {
      if (typeof event_id !== "string" || event_id.trim() === "") throw new TypeError("event_id must be a non-empty string");
      const safePayload = normalizeJson(payload);
      return serialize(async () => {
        const entries = await loadAndVerify();
        const existing = entries.find(entry => entry.event_id === event_id);
        if (existing) {
          if (canonicalJson(existing.payload) !== canonicalJson(safePayload)) {
            throw new Error("event_id already exists with a different payload");
          }
          return { disposition: "duplicate", entry: structuredClone(existing) };
        }
        const previous = entries.at(-1);
        const date = clock();
        if (!(date instanceof Date) || Number.isNaN(date.getTime())) throw new TypeError("clock must return a valid Date");
        const body = {
          format: FORMAT,
          version: VERSION,
          sequence: entries.length + 1,
          event_id,
          recorded_at: date.toISOString(),
          previous_hash: previous?.hash ?? "0".repeat(64),
          payload: safePayload
        };
        const entry = { ...body, hash: calculateEntryHash(body) };
        const appendResult = await store.appendEntry(structuredClone(entry));
        if (appendResult?.disposition === "duplicate") {
          const refreshed = await loadAndVerify();
          const committed = refreshed.find(item => item.event_id === event_id);
          if (!committed || canonicalJson(committed.payload) !== canonicalJson(safePayload)) {
            throw new Error("store reported a duplicate without the matching committed ledger entry");
          }
          return { disposition: "duplicate", entry: structuredClone(committed) };
        }
        if (appendResult?.disposition && appendResult.disposition !== "accepted") {
          throw new Error("store returned an unsupported append disposition");
        }
        return { disposition: "accepted", entry: structuredClone(entry) };
      });
    },

    async verify() {
      const entries = await loadAndVerify();
      return {
        format: FORMAT,
        status: "valid",
        entry_count: entries.length,
        head_sequence: entries.length,
        head_hash: entries.at(-1)?.hash ?? "0".repeat(64)
      };
    },

    async readAll() {
      return structuredClone(await loadAndVerify());
    },

    async exportBundle() {
      const entries = await loadAndVerify();
      const body = {
        format: FORMAT,
        version: VERSION,
        entry_count: entries.length,
        head_hash: entries.at(-1)?.hash ?? "0".repeat(64),
        entries
      };
      return { ...body, bundle_hash: sha256(canonicalJson(body)) };
    },

    async importBundle(bundle) {
      if (!isPlainRecord(bundle) || bundle.format !== FORMAT || bundle.version !== VERSION ||
          !Array.isArray(bundle.entries) || bundle.entry_count !== bundle.entries.length) {
        throw new Error("invalid SF-001 export bundle");
      }
      const body = {
        format: bundle.format,
        version: bundle.version,
        entry_count: bundle.entry_count,
        head_hash: bundle.head_hash,
        entries: bundle.entries
      };
      if (sha256(canonicalJson(body)) !== bundle.bundle_hash) throw new Error("export bundle checksum mismatch");
      let previousHash = "0".repeat(64);
      const verified = [];
      const eventIds = new Set();
      for (let index = 0; index < bundle.entries.length; index += 1) {
        const entry = validateEntry(bundle.entries[index], index + 1, previousHash);
        if (eventIds.has(entry.event_id)) throw new Error("duplicate event_id in export bundle: " + entry.event_id);
        eventIds.add(entry.event_id);
        verified.push(entry);
        previousHash = entry.hash;
      }
      if (previousHash !== bundle.head_hash) throw new Error("export bundle head hash mismatch");
      return serialize(async () => {
        const current = await loadAndVerify();
        if (current.length !== 0) throw new Error("bundle import requires an empty target ledger");
        if (typeof store.appendEntries === "function") {
          const result = await store.appendEntries(verified.map(entry => structuredClone(entry)));
          if (!result || result.disposition !== "accepted" || result.appended !== verified.length) {
            throw new Error("store returned an invalid atomic batch append result");
          }
        } else {
          // Generic stores may implement only single-record append. Their
          // import is validated before writes but is not all-or-nothing.
          for (const entry of verified) await store.appendEntry(structuredClone(entry));
        }
        return { imported: verified.length, head_hash: previousHash };
      });
    }
  });
}

export const SF001_LEDGER_FORMAT = FORMAT;
