import { mkdir, open, readFile, rename, rm } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { dirname, join, resolve } from "node:path";

const RUN_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/;
const STATE_VERSION = 1;

function assertRunId(runId) {
  if (typeof runId !== "string" || !RUN_ID.test(runId)) throw new TypeError("runId must be 3–80 safe identifier characters");
}

function emptyState() {
  return { version: STATE_VERSION, values: {}, events: [], logs: {} };
}

function validateState(state) {
  if (!state || typeof state !== "object" || state.version !== STATE_VERSION ||
      !state.values || typeof state.values !== "object" || Array.isArray(state.values) ||
      !Array.isArray(state.events) ||
      (state.logs !== undefined && (!state.logs || typeof state.logs !== "object" || Array.isArray(state.logs)))) {
    throw new Error("filesystem adapter state is invalid or has an unsupported version");
  }
  if (state.logs === undefined) state.logs = {};
  return state;
}

function digest(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function serialize(queue, operation) {
  const result = queue.then(operation);
  return { result, next: result.catch(() => {}) };
}

async function atomicWrite(filePath, bytes) {
  await mkdir(dirname(filePath), { recursive: true });
  const temporary = `${filePath}.${randomUUID()}.tmp`;
  const handle = await open(temporary, "wx", 0o600);
  try {
    await handle.writeFile(bytes);
    await handle.sync();
  } finally {
    await handle.close();
  }
  await rename(temporary, filePath);
  try {
    const directory = await open(dirname(filePath), "r");
    try { await directory.sync(); } finally { await directory.close(); }
  } catch {
    // Directory fsync is not available on every supported platform.
  }
}

async function loadState(filePath) {
  try {
    return validateState(JSON.parse(await readFile(filePath, "utf8")));
  } catch (error) {
    if (error?.code === "ENOENT") return emptyState();
    throw error;
  }
}

/**
 * Local single-host JSON snapshot adapter for isolated qualification only.
 * It is not a distributed database and provides no network, multi-host,
 * encryption-at-rest, or regional durability guarantee.
 */
export function createFilesystemJsonAdapter(options = {}) {
  if (typeof options.rootDir !== "string" || options.rootDir.trim() === "") {
    throw new TypeError("rootDir must be a non-empty path");
  }
  const rootDir = resolve(options.rootDir);

  return {
    metadata: {
      backend_id: "local.filesystem-json",
      backend_version: "1.0.0",
      durability_claim: "local-filesystem-only",
      concurrency_scope: "single-namespace-instance-serialized-writes"
    },
    capabilities: {
      restart: true,
      transactions: true,
      backup_restore: true,
      fault_injection: true
    },
    async openQualificationNamespace(runId) {
      assertRunId(runId);
      const namespaceDir = resolve(rootDir, runId);
      if (!namespaceDir.startsWith(rootDir + "/") && namespaceDir !== rootDir) {
        throw new Error("namespace path escaped configured root");
      }
      await mkdir(namespaceDir, { recursive: true });
      const statePath = join(namespaceDir, "state.json");
      let writeQueue = Promise.resolve();

      async function persist(state) {
        await atomicWrite(statePath, Buffer.from(JSON.stringify(validateState(state)), "utf8"));
      }

      function enqueue(operation) {
        const scheduled = serialize(writeQueue, operation);
        writeQueue = scheduled.next;
        return scheduled.result;
      }

      return {
        async write(key, value) {
          if (typeof key !== "string" || key.length === 0) throw new TypeError("key must be a non-empty string");
          return enqueue(async () => {
            const state = await loadState(statePath);
            state.values[key] = structuredClone(value);
            await persist(state);
          });
        },
        async read(key) {
          const state = await loadState(statePath);
          return Object.hasOwn(state.values, key) ? structuredClone(state.values[key]) : null;
        },
        async reopen() {
          await writeQueue;
          return {
            async read(key) {
              const state = await loadState(statePath);
              return Object.hasOwn(state.values, key) ? structuredClone(state.values[key]) : null;
            }
          };
        },
        async appendEvent(event) {
          if (!event || typeof event.event_id !== "string" || event.event_id.length === 0) {
            throw new TypeError("event.event_id must be a non-empty string");
          }
          return enqueue(async () => {
            const state = await loadState(statePath);
            if (state.events.some(item => item.event_id === event.event_id)) return { disposition: "duplicate" };
            state.events.push(structuredClone(event));
            await persist(state);
            return { disposition: "accepted" };
          });
        },
        async readEvents() {
          return structuredClone((await loadState(statePath)).events);
        },
        async readAppendOnlyLog(logId) {
          if (typeof logId !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(logId)) {
            throw new TypeError("logId must be 3–80 safe identifier characters");
          }
          const state = await loadState(statePath);
          return structuredClone(state.logs[logId] ?? []);
        },
        async appendLogEntry(logId, entry) {
          if (typeof logId !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(logId)) {
            throw new TypeError("logId must be 3–80 safe identifier characters");
          }
          if (!entry || typeof entry.event_id !== "string" || entry.event_id.length === 0 ||
              !Number.isSafeInteger(entry.sequence) || entry.sequence < 1 ||
              typeof entry.previous_hash !== "string" || typeof entry.hash !== "string") {
            throw new TypeError("append-only log entry has an invalid envelope");
          }
          return enqueue(async () => {
            const state = await loadState(statePath);
            const entries = state.logs[logId] ?? [];
            const duplicate = entries.find(item => item.event_id === entry.event_id);
            if (duplicate) {
              if (JSON.stringify(duplicate) !== JSON.stringify(entry)) {
                throw new Error("append-only log event_id conflicts with an existing record");
              }
              return { disposition: "duplicate" };
            }
            const previous = entries.at(-1);
            const expectedSequence = entries.length + 1;
            const expectedPreviousHash = previous?.hash ?? "0".repeat(64);
            if (entry.sequence !== expectedSequence || entry.previous_hash !== expectedPreviousHash) {
              throw new Error("append-only log head conflict");
            }
            state.logs[logId] = [...entries, structuredClone(entry)];
            await persist(state);
            return { disposition: "accepted" };
          });
        },
        async appendLogEntries(logId, batch) {
          if (typeof logId !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(logId)) {
            throw new TypeError("logId must be 3–80 safe identifier characters");
          }
          if (!Array.isArray(batch) || batch.length === 0) {
            throw new TypeError("append-only log batch must be a non-empty array");
          }
          for (const entry of batch) {
            if (!entry || typeof entry.event_id !== "string" || entry.event_id.length === 0 ||
                !Number.isSafeInteger(entry.sequence) || entry.sequence < 1 ||
                typeof entry.previous_hash !== "string" || typeof entry.hash !== "string") {
              throw new TypeError("append-only log entry has an invalid envelope");
            }
          }
          return enqueue(async () => {
            const state = await loadState(statePath);
            const existing = state.logs[logId] ?? [];
            const seen = new Set(existing.map(item => item.event_id));
            let expectedSequence = existing.length + 1;
            let expectedPreviousHash = existing.at(-1)?.hash ?? "0".repeat(64);
            const additions = [];
            for (const entry of batch) {
              if (seen.has(entry.event_id)) {
                throw new Error("append-only log batch contains an existing or duplicate event_id");
              }
              if (entry.sequence !== expectedSequence || entry.previous_hash !== expectedPreviousHash) {
                throw new Error("append-only log batch has a sequence or hash-head conflict");
              }
              seen.add(entry.event_id);
              additions.push(structuredClone(entry));
              expectedSequence += 1;
              expectedPreviousHash = entry.hash;
            }
            state.logs[logId] = [...existing, ...additions];
            await persist(state);
            return { disposition: "accepted", appended: additions.length };
          });
        },
        async transact(operations) {
          if (!Array.isArray(operations) || operations.length === 0) throw new TypeError("transaction requires a non-empty operations array");
          for (const operation of operations) {
            if (!operation || !["put", "delete"].includes(operation.type) || typeof operation.key !== "string" || operation.key.length === 0 ||
                (operation.type === "put" && !Object.hasOwn(operation, "value"))) {
              throw new TypeError("transaction contains an invalid operation");
            }
          }
          return enqueue(async () => {
            const state = await loadState(statePath);
            const next = structuredClone(state);
            for (const operation of operations) {
              if (operation.type === "put") next.values[operation.key] = structuredClone(operation.value);
              else delete next.values[operation.key];
            }
            await persist(next);
            return { committed: true, operation_count: operations.length };
          });
        },
        async backup(destinationDir) {
          if (typeof destinationDir !== "string" || destinationDir.trim() === "") throw new TypeError("destinationDir must be a non-empty path");
          await writeQueue;
          const bytes = await readFile(statePath).catch(error => {
            if (error?.code === "ENOENT") return Buffer.from(JSON.stringify(emptyState()), "utf8");
            throw error;
          });
          const target = resolve(destinationDir);
          await mkdir(target, { recursive: true });
          const manifest = { format_version: 1, run_id: runId, state_sha256: digest(bytes), byte_length: bytes.length };
          await atomicWrite(join(target, "state.json"), bytes);
          await atomicWrite(join(target, "manifest.json"), Buffer.from(JSON.stringify(manifest), "utf8"));
          return manifest;
        },
        async restore(sourceDir) {
          if (typeof sourceDir !== "string" || sourceDir.trim() === "") throw new TypeError("sourceDir must be a non-empty path");
          const source = resolve(sourceDir);
          const [bytes, manifestBytes] = await Promise.all([
            readFile(join(source, "state.json")),
            readFile(join(source, "manifest.json"))
          ]);
          const manifest = JSON.parse(manifestBytes.toString("utf8"));
          if (manifest.format_version !== 1 || manifest.state_sha256 !== digest(bytes) || manifest.byte_length !== bytes.length) {
            throw new Error("backup integrity verification failed");
          }
          validateState(JSON.parse(bytes.toString("utf8")));
          await enqueue(() => atomicWrite(statePath, bytes));
          return { restored: true, state_sha256: manifest.state_sha256 };
        },
        async simulateInterruptedWrite() {
          const temporary = `${statePath}.${randomUUID()}.tmp`;
          await mkdir(namespaceDir, { recursive: true });
          await open(temporary, "wx", 0o600).then(async handle => {
            try { await handle.writeFile("{\"interrupted\":"); await handle.sync(); }
            finally { await handle.close(); }
          });
          return { abandoned_temporary_file: true };
        },
        async cleanup(prefix) {
          if (typeof prefix !== "string" || !prefix.startsWith("qualification/")) {
            throw new Error("cleanup requires the expected qualification prefix");
          }
          await rm(namespaceDir, { recursive: true, force: true });
        }
      };
    }
  };
}
