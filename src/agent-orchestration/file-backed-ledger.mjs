import { createHash } from "node:crypto";
import { mkdir, open, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

const GENESIS = "0".repeat(64);

function digest(record) {
  return createHash("sha256").update(JSON.stringify({
    sequence: record.sequence,
    previous_hash: record.previous_hash,
    event: record.event
  })).digest("hex");
}

async function readVerified(filePath) {
  let raw;
  try {
    raw = await readFile(filePath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  if (raw.length === 0) return [];
  if (!raw.endsWith("\n")) {
    const error = new Error("journal_trailing_partial_record");
    error.code = "journal_integrity_failure";
    throw error;
  }
  const lines = raw.slice(0, -1).split("\n");
  const records = [];
  let previous = GENESIS;
  for (let index = 0; index < lines.length; index += 1) {
    let record;
    try {
      record = JSON.parse(lines[index]);
    } catch {
      const error = new Error(`journal_invalid_json_at_record_${index + 1}`);
      error.code = "journal_integrity_failure";
      throw error;
    }
    if (record.sequence !== index + 1 || record.previous_hash !== previous ||
        typeof record.hash !== "string" || record.hash !== digest(record) ||
        !record.event || typeof record.event.type !== "string") {
      const error = new Error(`journal_hash_chain_invalid_at_record_${index + 1}`);
      error.code = "journal_integrity_failure";
      throw error;
    }
    records.push(record);
    previous = record.hash;
  }
  return records;
}

function delay(ms) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, ms));
}

export function createFileBackedSharedLedger({
  directory, filename = "sf001-events.jsonl", lockTimeoutMs = 5_000
}) {
  if (typeof directory !== "string" || !directory.trim()) throw new TypeError("ledger_directory_required");
  if (typeof filename !== "string" || !filename || filename.includes("/") || filename.includes("\\")) {
    throw new TypeError("ledger_filename_must_be_a_single_file_name");
  }
  if (!Number.isInteger(lockTimeoutMs) || lockTimeoutMs < 1) throw new RangeError("lock_timeout_must_be_positive");
  const root = resolve(directory);
  const filePath = join(root, filename);
  const lockPath = join(root, `${filename}.lock`);

  async function withLock(operation) {
    await mkdir(dirname(filePath), { recursive: true });
    const deadline = Date.now() + lockTimeoutMs;
    let acquired = false;
    while (!acquired) {
      try {
        await mkdir(lockPath);
        await writeFile(join(lockPath, "owner.json"), JSON.stringify({
          pid: process.pid,
          created_at: new Date().toISOString()
        }), { flag: "wx" });
        acquired = true;
      } catch (error) {
        if (error.code !== "EEXIST") throw error;
        if (Date.now() >= deadline) {
          const timeout = new Error("ledger_lock_timeout_or_stale_lock");
          timeout.code = "ledger_lock_unavailable";
          throw timeout;
        }
        await delay(10);
      }
    }
    try {
      return await operation();
    } finally {
      await rm(lockPath, { recursive: true, force: true });
    }
  }

  async function appendLocked(event) {
    const records = await readVerified(filePath);
    const previous = records.length ? records[records.length - 1].hash : GENESIS;
    const body = {
      sequence: records.length + 1,
      previous_hash: previous,
      event: structuredClone(event)
    };
    const record = { ...body, hash: digest(body) };
    const handle = await open(filePath, "a");
    try {
      await handle.writeFile(JSON.stringify(record) + "\n", "utf8");
      await handle.sync();
    } finally {
      await handle.close();
    }
    return { sequence: record.sequence, hash: record.hash };
  }

  return Object.freeze({
    async append(event) {
      if (!event || typeof event !== "object" || typeof event.type !== "string" || !event.type.trim()) {
        throw new TypeError("ledger_event_invalid");
      }
      if (event.type === "idempotency.claimed") throw new TypeError("use_claim_for_idempotency_events");
      return withLock(() => appendLocked(event));
    },
    async claim(idempotencyKey, taskId) {
      if (typeof idempotencyKey !== "string" || !idempotencyKey.trim() ||
          typeof taskId !== "string" || !taskId.trim()) {
        throw new TypeError("ledger_claim_requires_key_and_task_id");
      }
      return withLock(async () => {
        const records = await readVerified(filePath);
        const prior = records.find((record) =>
          record.event.type === "idempotency.claimed" &&
          record.event.idempotency_key === idempotencyKey
        );
        if (prior) {
          const sameTask = prior.event.task_id === taskId;
          return {
            accepted: false,
            replay: sameTask,
            reason: sameTask ? "idempotency_already_claimed" : "idempotency_conflict",
            task_id: prior.event.task_id
          };
        }
        const result = await appendLocked({
          type: "idempotency.claimed",
          idempotency_key: idempotencyKey,
          task_id: taskId
        });
        return { accepted: true, replay: false, task_id: taskId, sequence: result.sequence };
      });
    },
    async snapshot() {
      return withLock(async () => (await readVerified(filePath)).map((record) => structuredClone(record.event)));
    },
    async verify() {
      return withLock(async () => {
        const records = await readVerified(filePath);
        return {
          valid: true,
          event_count: records.length,
          head_hash: records.length ? records[records.length - 1].hash : GENESIS
        };
      });
    },
    async recoveryReport() {
      return withLock(async () => {
        const records = await readVerified(filePath);
        const tasks = new Map();
        for (const record of records) {
          const event = record.event;
          if (typeof event.task_id !== "string") continue;
          if (event.type === "task.assigned") {
            tasks.set(event.task_id, { task_id: event.task_id, state: "assigned", last_sequence: record.sequence });
          } else if (event.type === "task.result") {
            tasks.set(event.task_id, {
              ...(tasks.get(event.task_id) ?? { task_id: event.task_id }),
              state: event.status,
              last_sequence: record.sequence
            });
          } else if (event.type === "recovery.abandoned") {
            tasks.set(event.task_id, {
              ...(tasks.get(event.task_id) ?? { task_id: event.task_id }),
              state: "abandoned",
              last_sequence: record.sequence
            });
          }
        }
        const interrupted = [...tasks.values()].filter((item) =>
          ["assigned", undefined].includes(item.state)
        ).map((item) => ({ ...item, recovery_action: "manual_review_required" }));
        return {
          event_count: records.length,
          interrupted,
          automatic_replay: false
        };
      });
    },
    get filePath() {
      return filePath;
    }
  });
}
