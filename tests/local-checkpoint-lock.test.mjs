import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  acquireLocalCheckpointLock,
  inspectLocalCheckpointLock,
  releaseLocalCheckpointLock
} from "../src/books/local-checkpoint-lock.mjs";

const childFixture = fileURLToPath(new URL("./fixtures/checkpoint-lock-holder.mjs", import.meta.url));

async function withTempRoot(run) {
  const root = await mkdtemp(path.join(tmpdir(), "seta-checkpoint-lock-"));
  try { await run(root); } finally { await rm(root, { recursive: true, force: true }); }
}

test("atomically acquires a lock and writes owner metadata", async () => withTempRoot(async (root) => {
  const lock = path.join(root, "checkpoint.lock");
  const result = await acquireLocalCheckpointLock(lock);
  assert.equal(result.acquired, true);
  assert.equal(result.code, "CHECKPOINT_LOCK_ACQUIRED");
  assert.match(result.ownerToken, /^[0-9a-f-]{36}$/i);
  const disk = JSON.parse(await readFile(path.join(lock, "owner.json"), "utf8"));
  assert.equal(disk.owner_token, result.ownerToken);
  assert.equal((await inspectLocalCheckpointLock(lock)).ownerStatus, "VALID");
}));

test("rejects competing acquisition and preserves the original owner", async () => withTempRoot(async (root) => {
  const lock = path.join(root, "checkpoint.lock");
  const first = await acquireLocalCheckpointLock(lock);
  const second = await acquireLocalCheckpointLock(lock);
  assert.equal(second.acquired, false);
  assert.equal(second.code, "CHECKPOINT_LOCK_HELD");
  assert.equal(second.owner.owner_token, first.ownerToken);
}));

test("only the matching owner token releases the lock", async () => withTempRoot(async (root) => {
  const lock = path.join(root, "checkpoint.lock");
  const first = await acquireLocalCheckpointLock(lock);
  const wrong = await releaseLocalCheckpointLock(lock, "00000000-0000-4000-8000-000000000000");
  assert.equal(wrong.released, false);
  assert.equal(wrong.code, "CHECKPOINT_LOCK_OWNER_MISMATCH");
  const right = await releaseLocalCheckpointLock(lock, first.ownerToken);
  assert.equal(right.released, true);
  assert.equal((await inspectLocalCheckpointLock(lock)).status, "UNOWNED");
}));

test("releasing an unowned path does not mutate it", async () => withTempRoot(async (root) => {
  const result = await releaseLocalCheckpointLock(path.join(root, "absent.lock"), "token");
  assert.equal(result.released, false);
  assert.equal(result.code, "CHECKPOINT_LOCK_NOT_HELD");
}));

test("missing or malformed owner metadata remains held and unreclaimable", async () => withTempRoot(async (root) => {
  const missing = path.join(root, "missing.lock");
  await mkdir(missing);
  const missingResult = await acquireLocalCheckpointLock(missing);
  assert.equal(missingResult.acquired, false);
  assert.equal(missingResult.ownerStatus, "MISSING");

  const malformed = path.join(root, "malformed.lock");
  await mkdir(malformed);
  await writeFile(path.join(malformed, "owner.json"), "{broken", { flag: "wx" });
  const malformedResult = await acquireLocalCheckpointLock(malformed);
  assert.equal(malformedResult.acquired, false);
  assert.equal(malformedResult.ownerStatus, "INVALID");
  const release = await releaseLocalCheckpointLock(malformed, "any-token");
  assert.equal(release.released, false);
  assert.equal(release.code, "CHECKPOINT_LOCK_OWNER_MISMATCH");
}));

test("separate child processes contend for one exclusive lock", async () => withTempRoot(async (root) => {
  const lock = path.join(root, "contended.lock");
  const holder = spawn(process.execPath, [childFixture, lock, "--hold"], { stdio: ["pipe", "pipe", "pipe"] });
  let output = "";
  holder.stdout.setEncoding("utf8");
  holder.stdout.on("data", (chunk) => { output += chunk; });
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("child did not acquire lock in time")), 5000);
      holder.stdout.on("data", () => {
        if (output.includes("ACQUIRED")) { clearTimeout(timeout); resolve(); }
      });
      holder.once("error", reject);
      holder.once("exit", (code) => { if (!output.includes("ACQUIRED")) reject(new Error(`holder exited ${code}: ${output}`)); });
    });
    const contender = spawnSync(process.execPath, [childFixture, lock], { encoding: "utf8" });
    assert.equal(contender.status, 2);
    assert.equal(contender.stdout.trim(), "HELD:VALID");
  } finally {
    if (holder.exitCode === null) {
      holder.stdin.write("release");
      await new Promise((resolve) => holder.once("exit", resolve));
    }
  }
}));

test("child-process exit leaves a held lock and later acquisition fails closed", async () => withTempRoot(async (root) => {
  const lock = path.join(root, "crash.lock");
  const child = spawnSync(process.execPath, [childFixture, lock], { encoding: "utf8" });
  assert.equal(child.status, 0, child.stderr);
  assert.equal(child.stdout.trim(), "ACQUIRED");
  const inspection = await inspectLocalCheckpointLock(lock);
  assert.equal(inspection.status, "HELD");
  assert.equal(inspection.ownerStatus, "VALID");
  const next = await acquireLocalCheckpointLock(lock);
  assert.equal(next.acquired, false);
  assert.equal(next.code, "CHECKPOINT_LOCK_HELD");
}));

test("does not recursively delete unexpected files during release", async () => withTempRoot(async (root) => {
  const lock = path.join(root, "extra.lock");
  const first = await acquireLocalCheckpointLock(lock);
  await writeFile(path.join(lock, "unexpected.txt"), "preserve");
  await assert.rejects(releaseLocalCheckpointLock(lock, first.ownerToken), (error) =>
    error.code === "CHECKPOINT_LOCK_DIRECTORY_NOT_EMPTY");
  assert.equal(await readFile(path.join(lock, "unexpected.txt"), "utf8"), "preserve");
}));

test("does not follow a symlink used as a lock directory", async () => withTempRoot(async (root) => {
  const realLock = path.join(root, "real.lock");
  const aliasLock = path.join(root, "alias.lock");
  const first = await acquireLocalCheckpointLock(realLock);
  await symlink(realLock, aliasLock, "dir");
  const inspection = await inspectLocalCheckpointLock(aliasLock);
  assert.equal(inspection.status, "NOT_A_LOCK_DIRECTORY");
  const release = await releaseLocalCheckpointLock(aliasLock, first.ownerToken);
  assert.equal(release.released, false);
  assert.equal((await inspectLocalCheckpointLock(realLock)).ownerStatus, "VALID");
}));

test("requires an existing parent directory", async () => withTempRoot(async (root) => {
  await assert.rejects(acquireLocalCheckpointLock(path.join(root, "absent", "checkpoint.lock")),
    (error) => error.code === "CHECKPOINT_LOCK_PARENT_UNAVAILABLE");
}));
