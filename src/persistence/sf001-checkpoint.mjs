const FORMAT = "SF-001-INDEPENDENT-CHECKPOINT-001";
const GENESIS_HASH = "0".repeat(64);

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

  async function currentCheckpoint() {
    const entries = await ledger.readAll();
    const verification = await ledger.verify();
    return {
      format: FORMAT,
      ledger_format: "SF-001-LEDGER-001",
      sequence: verification.head_sequence,
      head_hash: verification.head_hash,
      entry_count: entries.length
    };
  }

  return Object.freeze({
    async record() {
      const next = await currentCheckpoint();
      const prior = await checkpointStore.read();
      if (prior !== null && prior !== undefined) {
        if (prior.format !== FORMAT || !Number.isSafeInteger(prior.sequence) ||
            typeof prior.head_hash !== "string") {
          throw new Error("stored SF-001 checkpoint is malformed");
        }
        if (next.sequence < prior.sequence) {
          throw new Error("refusing to move independent checkpoint backwards");
        }
        if (next.sequence === prior.sequence && next.head_hash !== prior.head_hash) {
          throw new Error("checkpoint conflict at an existing sequence");
        }
      }
      await checkpointStore.write(structuredClone(next));
      return next;
    },

    async verify() {
      const checkpoint = await checkpointStore.read();
      if (checkpoint === null || checkpoint === undefined) {
        return { status: "missing", reason: "no independently retained checkpoint" };
      }
      if (checkpoint.format !== FORMAT || !Number.isSafeInteger(checkpoint.sequence) ||
          checkpoint.sequence < 0 || typeof checkpoint.head_hash !== "string") {
        return { status: "invalid", reason: "checkpoint format or fields are invalid" };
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
