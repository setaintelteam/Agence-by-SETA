import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const utility = path.join(root, "scripts/continuity/git-bundle.mjs");

function git(args, cwd) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"]
  }).trim();
}

function runUtility(args) {
  return spawnSync(process.execPath, [utility, ...args], {
    encoding: "utf8"
  });
}

function fixture(t) {
  const temp = mkdtempSync(path.join(os.tmpdir(), "seta-git-bundle-"));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const repo = path.join(temp, "source repo");
  mkdirSync(repo);
  git(["init", "-b", "main"], repo);
  git(["config", "user.name", "SETA Test"], repo);
  git(["config", "user.email", "seta-test@example.invalid"], repo);
  return { temp, repo };
}

function commitFile(repo, name, value) {
  const fs = requireFs();
  fs.writeFileSync(path.join(repo, name), value);
  git(["add", name], repo);
  git(["commit", "-m", `add ${name}`], repo);
}

function requireFs() {
  return awaitlessFs;
}
const awaitlessFs = await import("node:fs");

test("creates and verifies a portable bundle containing all local refs", (t) => {
  const { temp, repo } = fixture(t);
  commitFile(repo, "README.md", "SETA offline repository\n");
  git(["switch", "-c", "continuity/test-branch"], repo);
  commitFile(repo, "branch.txt", "branch commit\n");
  const bundle = path.join(temp, "backup", "repo.bundle");

  const created = runUtility(["create", repo, bundle]);
  assert.equal(created.status, 0, created.stderr);
  assert.equal(JSON.parse(created.stdout).ok, true);

  const verified = runUtility(["verify", bundle]);
  assert.equal(verified.status, 0, verified.stderr);
  assert.equal(JSON.parse(verified.stdout).ok, true);

  const heads = git(["bundle", "list-heads", bundle]);
  assert.match(heads, /refs\/heads\/main/);
  assert.match(heads, /refs\/heads\/continuity\/test-branch/);
});

test("clones a verified bundle to a new destination and preserves commits", (t) => {
  const { temp, repo } = fixture(t);
  commitFile(repo, "continuity.txt", "offline work retained\n");
  const bundle = path.join(temp, "repo.bundle");
  const destination = path.join(temp, "restored", "clone");

  const created = runUtility(["create", repo, bundle]);
  assert.equal(created.status, 0, created.stderr);

  const cloned = runUtility(["clone", bundle, destination]);
  assert.equal(cloned.status, 0, cloned.stderr);
  assert.equal(JSON.parse(cloned.stdout).ok, true);
  assert.equal(readFileSync(path.join(destination, "continuity.txt"), "utf8"), "offline work retained\n");
  assert.equal(git(["rev-parse", "HEAD"], destination), git(["rev-parse", "HEAD"], repo));
});

test("refuses to overwrite an existing bundle", (t) => {
  const { temp, repo } = fixture(t);
  commitFile(repo, "file.txt", "content\n");
  const bundle = path.join(temp, "existing.bundle");
  const first = runUtility(["create", repo, bundle]);
  assert.equal(first.status, 0, first.stderr);

  const second = runUtility(["create", repo, bundle]);
  assert.notEqual(second.status, 0);
  assert.match(second.stderr, /Refusing to overwrite/);
});

test("refuses to clone over an existing destination", (t) => {
  const { temp, repo } = fixture(t);
  commitFile(repo, "file.txt", "content\n");
  const bundle = path.join(temp, "repo.bundle");
  const destination = path.join(temp, "already-there");
  const created = runUtility(["create", repo, bundle]);
  assert.equal(created.status, 0, created.stderr);
  mkdirSync(destination);

  const cloned = runUtility(["clone", bundle, destination]);
  assert.notEqual(cloned.status, 0);
  assert.match(cloned.stderr, /Refusing to clone over/);
});

test("rejects a missing or invalid bundle", (t) => {
  const { temp } = fixture(t);
  const missing = runUtility(["verify", path.join(temp, "missing.bundle")]);
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /does not exist/);

  const invalid = path.join(temp, "invalid.bundle");
  awaitlessFs.writeFileSync(invalid, "not a git bundle");
  const result = runUtility(["verify", invalid]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /git bundle verify failed/);
});

test("does not require or attempt any network operation", (t) => {
  const { temp, repo } = fixture(t);
  commitFile(repo, "offline.txt", "no remote configured\n");
  assert.equal(git(["remote"], repo), "");
  const bundle = path.join(temp, "offline.bundle");
  const created = runUtility(["create", repo, bundle]);
  assert.equal(created.status, 0, created.stderr);
});
