/**
 * Bridges the SF-001 ledger store contract to the filesystem adapter's
 * serialized append-only log primitive.
 *
 * Concurrency is limited to one namespace instance. Do not share this adapter
 * across processes or hosts and infer a global lock.
 */
export function createFilesystemSf001LedgerStore({ namespace, logId = "sf001-ledger-001" }) {
  if (!namespace || typeof namespace.readAppendOnlyLog !== "function" ||
      typeof namespace.appendLogEntry !== "function") {
    throw new TypeError("namespace must implement readAppendOnlyLog() and appendLogEntry()");
  }
  if (typeof logId !== "string" || logId.trim() === "") {
    throw new TypeError("logId must be a non-empty string");
  }

  return Object.freeze({
    async readEntries() {
      return namespace.readAppendOnlyLog(logId);
    },
    async appendEntry(entry) {
      const result = await namespace.appendLogEntry(logId, entry);
      if (!result || !["accepted", "duplicate"].includes(result.disposition)) {
        throw new Error("filesystem append-only log returned an invalid disposition");
      }
      if (result.disposition === "duplicate") {
        const entries = await namespace.readAppendOnlyLog(logId);
        const existing = entries.find(item => item.event_id === entry.event_id);
        if (!existing || JSON.stringify(existing) !== JSON.stringify(entry)) {
          throw new Error("filesystem append-only log duplicate does not match requested entry");
        }
      }
      return result;
    },
    ...(typeof namespace.appendLogEntries === "function" ? {
      async appendEntries(entries) {
        const result = await namespace.appendLogEntries(logId, entries);
        if (!result || result.disposition !== "accepted" || result.appended !== entries.length) {
          throw new Error("filesystem append-only log batch returned an invalid result");
        }
        return result;
      }
    } : {})
  });
}
