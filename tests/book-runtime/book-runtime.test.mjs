import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, cp, readFile, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { loadBookPackage, searchBook } from "../../src/book-runtime/index.mjs";

const fixture = new URL("../../examples/book-package/agence-book-os-core/", import.meta.url);

test("loads a verified book and returns metadata", async () => {
  const book = await loadBookPackage(fixture);
  assert.equal(book.book.book_id, "agence.book-os.core");
  assert.equal(book.integrity.valid, true);
  assert.equal(book.sections.length, 1);
});

test("search returns a passage with a stable source reference", async () => {
  const book = await loadBookPackage(fixture);
  const results = searchBook(book, "read-only package");
  assert.equal(results.length, 1);
  assert.equal(results[0].book_id, "agence.book-os.core");
  assert.equal(results[0].version, "0.1.0");
  assert.match(results[0].source_ref, /^agence\.book-os\.core@0\.1\.0:/);
  assert.match(results[0].excerpt, /read-only book package/);
});

test("search rejects empty, too-short and excessive queries", async () => {
  const book = await loadBookPackage(fixture);
  assert.throws(() => searchBook(book, ""), /Search query/);
  assert.throws(() => searchBook(book, "x"), /Search query/);
  assert.throws(() => searchBook(book, "x".repeat(301)), /Search query/);
});

test("search enforces bounded result limits", async () => {
  const book = await loadBookPackage(fixture);
  assert.throws(() => searchBook(book, "book", { limit: 0 }), /limit/);
  assert.throws(() => searchBook(book, "book", { limit: 51 }), /limit/);
});

test("runtime refuses a package whose indexed content was tampered", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "agence-runtime-tamper-"));
  try {
    await cp(fixture, temp, { recursive: true });
    await writeFile(path.join(temp, "chapters/intro.md"), "Changed content.");
    await assert.rejects(() => loadBookPackage(temp), /Size mismatch|SHA-256 mismatch/);
  } finally { await rm(temp, { recursive: true, force: true }); }
});

test("runtime rejects a content root outside package", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "agence-runtime-path-"));
  try {
    await cp(fixture, temp, { recursive: true });
    const manifestPath = path.join(temp, "book.json");
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    manifest.content_root = "../outside";
    await writeFile(manifestPath, JSON.stringify(manifest));
    await assert.rejects(() => loadBookPackage(temp), /SHA-256 mismatch|Content path escapes/);
  } finally { await rm(temp, { recursive: true, force: true }); }
});
