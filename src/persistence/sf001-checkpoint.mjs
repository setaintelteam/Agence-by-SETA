const FORMAT = "SF-001-INDEPENDENT-CHECKPOINT-001";
const LEDGER_FORMAT = "SF-001-LEDGER-001";
const GENESIS_HASH = "0".repeat(64);
const HASH = /^[a-f0-9]{64}$/;
const FIELDS = ["format", "ledger_format", "sequence", "head_hash", "entry_count"];

function validCheckpoint(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).length === FIELDS.length &&
    FIELDS.every(key => Object.hasOwn(value, key)) &&
    value.format === FORMAT && value.ledger_format === LEDGER_FORMAT &&
    Number.isSafeInteger(value.sequence) && value.sequence >= 0 &&
    value.entry_count === value.sequence &&
    typeof value.head_hash === "string" && HASH.test(value.head_hash) &&
    (value.sequence !== 0 || value.head_hash === GENESIS_HASH);
}

/**
 * Adds independently retained head checkpoints to an SF-001 ledger.
 * checkpointStore must be administered separately from the ledger store.
 * This module cannot make two stores independent; deployment must enforce it.
 */
export function createSf001IntegrityCheckpoint({ ledger, checkpointStore }) {
  if (!ledger || typeof ledger.verify !== "function" || typeof ledger.readAll !== "function") {
    throw new TypeError("ledger must implement verify() and readAll()");
  }
  if (!checkpointStore || typeof checkpointStore.read !== "function" ||
      typeof checkpointStore.write !== "function") {
    throw new TypeError("checkpointStore must implement read() and write(checkpoint)");
  }
  let queue = Promise.resolve();

  function serialize(operation) {
    const result = queue.then(operation);
    queue = result.catch(() => {});
    return result;
  }

  async function currentCheckpoint() {
    const entries = await ledger.readAll();
    return {
      format: FORMAT,
      ledger_format: LEDGER_FORMAT,
      sequence: entries.length,
      head_hash: entries.at(-1)?.hash ?? GENESIS_HASH,
      entry_count: entries.length
    };
  }

  return Object.freeze({
    record() {
      return serialize(async () => {
        const ledgerResult = await ledger.verify();
        if (!ledgerResult || ledgerResult.status !== "valid") {
          throw new Error("refusing to checkpoint an invalid SF-001 ledger");
        }
        const next = await currentCheckpoint();
        const prior = await checkpointStore.read();
        if (prior !== null && prior !== undefined) {
          if (!validCheckpoint(prior)) throw new Error("stored SF-001 checkpoint is malformed");
          if (next.sequence < prior.sequence) {
            throw new Error("refusing to move independent checkpoint backwards");
          }
          if (next.sequence === prior.sequence && next.head_hash !== prior.head_hash) {
            throw new Error("checkpoint conflict at an existing sequence");
          }
        }
        await checkpointStore.write(structuredClone(next));
        return next;
      });
    },

    async verify() {
      const checkpoint = await checkpointStore.read();
      if (checkpoint === null || checkpoint === undefined) {
        return { status: "missing", reason: "no independently retained checkpoint" };
      }
      if (!validCheckpoint(checkpoint)) {
        return { status: "invalid", reason: "checkpoint format or fields are invalid" };
      }
      const ledgerResult = await ledger.verify();
      if (!ledgerResult || ledgerResult.status !== "valid") {
        return {
          status: "ledger_invalid",
          reason: "current ledger failed its full-chain verification",
          ledger_status: ledgerResult?.status ?? "unknown"
        };
      }
      const entries = await ledger.readAll();
      const headHashAtCheckpoint = checkpoint.sequence === 0
        ? GENESIS_HASH
        : entries[checkpoint.sequence - 1]?.hash;
      if (entries.length < checkpoint.sequence || headHashAtCheckpoint !== checkpoint.head_hash) {
        return {
          status: "rollback_detected",
          checkpoint_sequence: checkpoint.sequence,
          current_sequence: entries.length
        };
      }
      return {
        status: "valid",
        checkpoint_sequence: checkpoint.sequence,
        current_sequence: entries.length,
        checkpoint_is_current_head: entries.length === checkpoint.sequence
      };
    }
  });
}
