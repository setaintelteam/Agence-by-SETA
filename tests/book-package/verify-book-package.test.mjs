import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm, cp } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { verifyBookPackage } from "../../scripts/verify-book-package.mjs";

const fixture = new URL("../../examples/book-package/agence-book-os-core/", import.meta.url);

test("verifies the read-only Book-OS fixture", async () => {
  const result = await verifyBookPackage(fixture);
  assert.equal(result.valid, true);
  assert.equal(result.package_id, "agence.book-os.core");
  assert.equal(result.files_verified, 1);
  assert.equal(result.authenticated, false);
  assert.equal(result.execution_authorized, false);
});

test("rejects a tampered payload", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "agence-book-"));
  try {
    await cp(fixture, temp, { recursive: true });
    await writeFile(path.join(temp, "chapters/intro.md"), "tampered content");
    await assert.rejects(() => verifyBookPackage(temp), /Size mismatch|SHA-256 mismatch/);
  } finally { await rm(temp, { recursive: true, force: true }); }
});

test("rejects a path that escapes the package root", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "agence-book-path-"));
  try {
    const index = JSON.parse(await readFile(new URL("package-index.json", fixture), "utf8"));
    index.files[0].path = "../outside.md";
    await writeFile(path.join(temp, "package-index.json"), JSON.stringify(index));
    await writeFile(path.join(temp, "book.json"), JSON.stringify({ book_id: index.package_id }));
    await assert.rejects(() => verifyBookPackage(temp), /Invalid package index/);
  } finally { await rm(temp, { recursive: true, force: true }); }
});

test("rejects a mismatched manifest identity", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "agence-book-id-"));
  try {
    await cp(fixture, temp, { recursive: true });
    const manifestPath = path.join(temp, "book.json");
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    manifest.book_id = "different.book.id";
    await writeFile(manifestPath, JSON.stringify(manifest));
    await assert.rejects(() => verifyBookPackage(temp), /Package ID does not match/);
  } finally { await rm(temp, { recursive: true, force: true }); }
});
test("rejects unlisted extra payload files", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "agence-book-extra-"));
  try {
    await cp(fixture, temp, { recursive: true });
    await writeFile(path.join(temp, "unexpected.txt"), "not in package index");
    await assert.rejects(() => verifyBookPackage(temp), /Unlisted package file/);
  } finally { await rm(temp, { recursive: true, force: true }); }
});
