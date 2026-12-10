import { createHash } from "node:crypto";
import { open, readFile } from "node:fs/promises";
import { dirname } from "node:path";
import { mkdir } from "node:fs/promises";

const GENESIS_HASH = "0".repeat(64);

function digest(value) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

function eventHash(event) {
  const { hash, ...unsigned } = event;
  return digest(unsigned);
}

function duplicateError() {
  const error = new Error("An event with this idempotency key already exists.");
  error.code = "DUPLICATE_RECORD";
  return error;
}

/**
 * Local append-only JSONL ledger.
 *
 * Guarantees: serialized writes through one store instance, fsync after append,
 * idempotency-key uniqueness within the verified file, and a SHA-256 hash chain.
 * Scope: one local filesystem and one cooperating Node.js process. This is not
 * a distributed transaction coordinator or a substitute for a replicated DB.
 */
export function createAppendOnlyJsonlStore({ filePath, clock = () => new Date() } = {}) {
  if (typeof filePath !== "string" || !filePath.trim()) {
    throw new TypeError("filePath must be a non-empty string");
  }

  let writeQueue = Promise.resolve();

  async function readAndVerify() {
    let source;
    try {
      source = await readFile(filePath, "utf8");
    } catch (error) {
      if (error.code === "ENOENT") return [];
      throw error;
    }
    if (!source) return [];
    if (!source.endsWith("\n")) throw new Error("Ledger integrity failure: incomplete final line");

    const lines = source.trimEnd().split("\n");
    const events = [];
    let previousHash = GENESIS_HASH;
    const idempotencyKeys = new Set();

    for (let index = 0; index < lines.length; index += 1) {
      let event;
      try {
        event = JSON.parse(lines[index]);
      } catch {
        throw new Error(`Ledger integrity failure: invalid JSON at line ${index + 1}`);
      }
      const expectedSequence = index + 1;
      if (event.sequence !== expectedSequence || event.previous_hash !== previousHash) {
        throw new Error(`Ledger integrity failure: broken chain at line ${expectedSequence}`);
      }
      const expectedHash = eventHash(event);
      if (event.hash !== expectedHash) {
        throw new Error(`Ledger integrity failure: hash mismatch at line ${expectedSequence}`);
      }
      if (typeof event.idempotency_key !== "string" || !event.idempotency_key) {
        throw new Error(`Ledger integrity failure: missing idempotency key at line ${expectedSequence}`);
      }
      if (idempotencyKeys.has(event.idempotency_key)) {
        throw new Error(`Ledger integrity failure: duplicate idempotency key at line ${expectedSequence}`);
      }
      idempotencyKeys.add(event.idempotency_key);
      previousHash = event.hash;
      events.push(event);
    }
    return events;
  }

  async function append(record, { idempotencyKey } = {}) {
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      throw new TypeError("record must be an object");
    }
    if (typeof idempotencyKey !== "string" || !idempotencyKey.trim()) {
      throw new TypeError("idempotencyKey must be a non-empty string");
    }

    const operation = writeQueue.then(async () => {
      await mkdir(dirname(filePath), { recursive: true });
      const events = await readAndVerify();
      if (events.some(event => event.idempotency_key === idempotencyKey)) throw duplicateError();

      const previous = events.at(-1);
      const unsigned = {
        sequence: events.length + 1,
        recorded_at: clock().toISOString(),
        idempotency_key: idempotencyKey,
        previous_hash: previous?.hash ?? GENESIS_HASH,
        record: structuredClone(record)
      };
      const event = { ...unsigned, hash: eventHash(unsigned) };
      const handle = await open(filePath, "a");
      try {
        await handle.writeFile(`${JSON.stringify(event)}\n`, "utf8");
        await handle.sync();
      } finally {
        await handle.close();
      }
      return structuredClone(event);
    });
    writeQueue = operation.catch(() => {});
    return operation;
  }

  async function list() {
    return (await readAndVerify()).map(event => structuredClone(event));
  }

  async function getById(idempotencyKey) {
    const event = (await readAndVerify()).find(item => item.idempotency_key === idempotencyKey);
    return event ? structuredClone(event) : null;
  }

  async function verifyChain() {
    try {
      const events = await readAndVerify();
      return {
        valid: true,
        event_count: events.length,
        head_hash: events.at(-1)?.hash ?? GENESIS_HASH
      };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }

  return Object.freeze({ append, list, getById, verifyChain });
}
