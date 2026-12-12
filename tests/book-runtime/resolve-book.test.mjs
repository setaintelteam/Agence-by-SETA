import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolveBookPackage } from "../../src/book-runtime/resolve-book.mjs";

const fixtureDirectory = new URL("../../examples/arithmetic-books/books/AAR-001/", import.meta.url);

test("resolves a valid local book as inert read-only content", () => {
  const result = resolveBookPackage(fixtureDirectory.pathname);
  assert.equal(result.book_id, "aar-001");
  assert.equal(result.execution_mode, "read_only");
  assert.equal(result.trust_status, "unverified");
  assert.equal(result.signature_verified, false);
  assert.match(result.content, /Universal Arithmetic Engine/);
});

test("rejects unsupported manifest versions", () => {
  const directory = mkdtempSync(join(tmpdir(), "agence-book-version-"));
  try {
    const manifest = JSON.parse(readFileSync(new URL("../../examples/arithmetic-books/books/AAR-001/book.manifest.json", import.meta.url), "utf8"));
    manifest.manifest_version = "9.0.0";
    writeFileSync(join(directory, "book.manifest.json"), JSON.stringify(manifest));
    mkdirSync(join(directory, "content"));
    writeFileSync(join(directory, "content", "README.md"), "inert");
    assert.throws(() => resolveBookPackage(directory), /unsupported_manifest_version/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("rejects content-root traversal outside the package", () => {
  const directory = mkdtempSync(join(tmpdir(), "agence-book-traversal-"));
  try {
    const manifest = JSON.parse(readFileSync(new URL("../../examples/arithmetic-books/books/AAR-001/book.manifest.json", import.meta.url), "utf8"));
    manifest.content_root = "../../";
    writeFileSync(join(directory, "book.manifest.json"), JSON.stringify(manifest));
    assert.throws(() => resolveBookPackage(directory), /content_root_outside_package/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
