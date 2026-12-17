import { randomUUID } from "node:crypto";
import { hostname } from "node:os";
import { mkdir, readFile, unlink, rmdir, stat, lstat, writeFile } from "node:fs/promises";
import path from "node:path";

const OWNER_KEYS = ["schema_version", "owner_token", "process_id", "hostname", "acquired_at", "purpose"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function errorWithCode(message, code) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function validOwner(owner) {
  return Boolean(owner && typeof owner === "object" && !Array.isArray(owner)
    && Object.keys(owner).sort().join("|") === [...OWNER_KEYS].sort().join("|")
    && owner.schema_version === "1.0.0"
    && typeof owner.owner_token === "string" && UUID.test(owner.owner_token)
    && Number.isSafeInteger(owner.process_id) && owner.process_id > 0
    && typeof owner.hostname === "string" && owner.hostname.length > 0 && owner.hostname.length <= 255
    && typeof owner.acquired_at === "string"
    && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(owner.acquired_at)
    && !Number.isNaN(Date.parse(owner.acquired_at))
    && owner.purpose === "checkpoint-write");
}

async function readOwner(lockDirectory) {
  try {
    const ownerPath = path.join(lockDirectory, "owner.json");
    const ownerInfo = await lstat(ownerPath);
    if (!ownerInfo.isFile()) return { ownerStatus: "INVALID", owner: null };
    const owner = JSON.parse(await readFile(ownerPath, "utf8"));
    return validOwner(owner)
      ? { ownerStatus: "VALID", owner: { ...owner } }
      : { ownerStatus: "INVALID", owner: null };
  } catch (error) {
    if (error.code === "ENOENT") return { ownerStatus: "MISSING", owner: null };
    if (error instanceof SyntaxError) return { ownerStatus: "INVALID", owner: null };
    return { ownerStatus: "UNREADABLE", owner: null };
  }
}

/**
 * Acquire a local lock by atomic, non-recursive mkdir.
 * The parent must already exist and be trusted. This is not a distributed lock.
 */
export async function acquireLocalCheckpointLock(lockDirectory) {
  if (typeof lockDirectory !== "string" || lockDirectory.length === 0) {
    throw errorWithCode("A lock directory path is required", "INVALID_CHECKPOINT_LOCK_PATH");
  }
  const absoluteLockDirectory = path.resolve(lockDirectory);
  const parent = path.dirname(absoluteLockDirectory);
  const parentInfo = await stat(parent).catch((error) => {
    throw errorWithCode(`Lock parent is unavailable: ${error.message}`, "CHECKPOINT_LOCK_PARENT_UNAVAILABLE");
  });
  if (!parentInfo.isDirectory()) {
    throw errorWithCode("Lock parent must be an existing directory", "CHECKPOINT_LOCK_PARENT_UNAVAILABLE");
  }

  try {
    await mkdir(absoluteLockDirectory, { mode: 0o700 });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    const existing = await readOwner(absoluteLockDirectory);
    return {
      acquired: false,
      code: "CHECKPOINT_LOCK_HELD",
      ownerStatus: existing.ownerStatus,
      owner: existing.owner
    };
  }

  const owner = {
    schema_version: "1.0.0",
    owner_token: randomUUID(),
    process_id: process.pid,
    hostname: hostname(),
    acquired_at: new Date().toISOString(),
    purpose: "checkpoint-write"
  };
  try {
    await writeFile(path.join(absoluteLockDirectory, "owner.json"), JSON.stringify(owner, null, 2) + "\n", {
      flag: "wx",
      mode: 0o600
    });
  } catch (error) {
    // Fail closed. Do not remove a lock directory whose initialization was interrupted.
    throw errorWithCode(`Lock acquired but owner metadata initialization failed: ${error.message}`, "CHECKPOINT_LOCK_INITIALIZATION_FAILED");
  }
  return { acquired: true, code: "CHECKPOINT_LOCK_ACQUIRED", ownerToken: owner.owner_token, owner: { ...owner } };
}

/** Read-only inspection. Missing or malformed metadata never makes a lock reclaimable. */
export async function inspectLocalCheckpointLock(lockDirectory) {
  try {
    const info = await lstat(lockDirectory);
    if (!info.isDirectory()) return { status: "NOT_A_LOCK_DIRECTORY", ownerStatus: "INVALID", owner: null };
    const existing = await readOwner(lockDirectory);
    return { status: "HELD", ...existing };
  } catch (error) {
    if (error.code === "ENOENT") return { status: "UNOWNED", ownerStatus: "MISSING", owner: null };
    throw error;
  }
}

/**
 * Release only a lock whose owner token matches. Only owner.json is unlinked;
 * rmdir then refuses to remove a directory containing any unexpected entries.
 */
export async function releaseLocalCheckpointLock(lockDirectory, ownerToken) {
  const inspection = await inspectLocalCheckpointLock(lockDirectory);
  if (inspection.status !== "HELD") {
    return { released: false, code: "CHECKPOINT_LOCK_NOT_HELD", ownerStatus: inspection.ownerStatus };
  }
  if (inspection.ownerStatus !== "VALID" || typeof ownerToken !== "string"
    || inspection.owner.owner_token !== ownerToken) {
    return { released: false, code: "CHECKPOINT_LOCK_OWNER_MISMATCH", ownerStatus: inspection.ownerStatus };
  }
  await unlink(path.join(path.resolve(lockDirectory), "owner.json"));
  try {
    await rmdir(path.resolve(lockDirectory));
  } catch (error) {
    // No recursive deletion: unexpected entries leave a fail-closed empty/held directory.
    throw errorWithCode(`Owner metadata removed but lock directory could not be removed: ${error.message}`, "CHECKPOINT_LOCK_DIRECTORY_NOT_EMPTY");
  }
  return { released: true, code: "CHECKPOINT_LOCK_RELEASED" };
}
