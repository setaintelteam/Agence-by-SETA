import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = path.resolve(new URL("..", import.meta.url).pathname);
const planner = path.join(root, "scripts/plan-release.mjs");
const fixture = JSON.parse(await readFile(path.join(root, "examples/release-manifest/release-candidate-synthetic-1.0.0.json"), "utf8"));

async function runCase(changeManifest, files = {}) {
  const temp = await mkdtemp(path.join(os.tmpdir(), "agence-release-plan-"));
  try {
    const dir = path.join(temp, "artifacts");
    await mkdir(dir);
    const manifest = structuredClone(fixture);
    await changeManifest(manifest);
    for (const [name, bytes] of Object.entries(files)) await writeFile(path.join(dir, name), bytes);
    const manifestPath = path.join(temp, "manifest.json");
    await writeFile(manifestPath, JSON.stringify(manifest));
    const result = spawnSync(process.execPath, [planner, "--manifest", manifestPath, "--artifacts-dir", dir], { encoding: "utf8" });
    return { ...result, plan: result.stdout ? JSON.parse(result.stdout) : null };
  } finally { await rm(temp, { recursive: true, force: true }); }
}

test("verifies actual bytes and never authorizes publication", async () => {
  const bytes = "synthetic test artifact";
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const result = await runCase(m => { m.artifacts = [{ ...m.artifacts[0], filename: "test.bin", sha256 }]; }, { "test.bin": bytes });
  assert.equal(result.status, 0);
  assert.equal(result.plan.result, "ready_for_human_review");
  assert.equal(result.plan.artifacts[0].status, "verified");
  assert.equal(result.plan.publication_authorized, false);
  assert.equal(result.plan.network_access, "not_used");
});

test("reports absent synthetic fixture artifacts as blocked", async () => {
  const result = await runCase(() => {});
  assert.equal(result.status, 2);
  assert.equal(result.plan.result, "blocked");
  assert.equal(result.plan.summary.verified, 0);
  assert.ok(result.plan.artifacts.every(item => item.status === "missing"));
});

test("digest mismatch blocks the plan", async () => {
  const result = await runCase(m => { m.artifacts = [{ ...m.artifacts[0], filename: "wrong.bin" }]; }, { "wrong.bin": "different bytes" });
  assert.equal(result.status, 2);
  assert.equal(result.plan.artifacts[0].status, "digest_mismatch");
});

test("schema rejects traversal filenames", async () => {
  const result = await runCase(m => { m.artifacts = [{ ...m.artifacts[0], filename: "../outside.bin" }]; });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /manifest schema invalid/);
});

test("requires explicit manifest and artifact directory", () => {
  const result = spawnSync(process.execPath, [planner], { encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /usage:/);
});
