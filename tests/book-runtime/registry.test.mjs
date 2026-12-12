import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { createBookRegistry, loadBookPackage } from "../../src/book-runtime/registry.mjs";

function fixture(root, id, dependencies = []) {
  const dir = path.join(root, id);
  mkdirSync(path.join(dir, "chapters"), { recursive: true });
  writeFileSync(path.join(dir, "chapters", "README.md"), `# ${id}\n\nlongevity arithmetic\n`);
  writeFileSync(path.join(dir, "manifest.json"), JSON.stringify({
    manifest_version: "1.0.0", book_id: id, title: id, version: "0.1.0",
    content_root: "chapters", dependencies: dependencies.map((book_id) => ({ book_id, version_range: "^0.1.0" })),
    capabilities: ["book.read"], trust: { execution_default: "read_only", signature: { key_reference: null } }
  }));
}

test("loads inert read-only book package", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "seta-books-"));
  try {
    fixture(root, "aar-001");
    const book = loadBookPackage(root, "aar-001");
    assert.equal(book.manifest.book_id, "aar-001");
    assert.equal(book.executionAllowed, false);
    assert.equal(book.trustStatus, "unsigned");
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("rejects path traversal book IDs", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "seta-books-"));
  try { assert.throws(() => loadBookPackage(root, "../outside"), /Invalid book ID/); }
  finally { rmSync(root, { recursive: true, force: true }); }
});

test("indexes packages, resolves dependencies and searches chapters", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "seta-books-"));
  try {
    fixture(root, "aar-001");
    fixture(root, "aar-002", ["aar-001"]);
    const registry = createBookRegistry(root);
    assert.equal(registry.list().length, 2);
    assert.equal(registry.get("aar-002").manifest.dependencies[0].book_id, "aar-001");
    assert.deepEqual(registry.search("longevity").map((item) => item.book_id), ["aar-001", "aar-002"]);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("rejects missing dependencies and dependency cycles", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "seta-books-"));
  try {
    fixture(root, "aar-001", ["aar-002"]);
    assert.throws(() => createBookRegistry(root), /Missing book dependency/);
  } finally { rmSync(root, { recursive: true, force: true }); }
  const cyclic = mkdtempSync(path.join(os.tmpdir(), "seta-books-"));
  try {
    fixture(cyclic, "aar-001", ["aar-002"]);
    fixture(cyclic, "aar-002", ["aar-001"]);
    assert.throws(() => createBookRegistry(cyclic), /Dependency cycle/);
  } finally { rmSync(cyclic, { recursive: true, force: true }); }
});

test("loads the committed twelve-book series", () => {
  const root = new URL("../../examples/arithmetic-books/books/", import.meta.url);
  const registry = createBookRegistry(root);
  assert.equal(registry.list().length, 12);
  assert.equal(registry.get("aar-010").manifest.title, "Human Healthspan and Lifespan Models");
  assert.deepEqual(registry.search("Sequence representation").map((item) => item.book_id), ["aar-006"]);
});

test("PULL is denied by default and requires an explicit policy decision", () => {
  const root = new URL("../../examples/arithmetic-books/books/", import.meta.url);
  const registry = createBookRegistry(root);
  assert.throws(() => registry.pull({ bookId: "aar-001" }), /denied/);
  const pulled = registry.pull({
    bookId: "aar-001",
    relativePath: "README.md",
    authorize: (request) => request.operation === "book.pull" && request.book_id === "aar-001"
  });
  assert.match(pulled.content, /Universal Arithmetic Engine/);
  assert.equal(pulled.execution_allowed, false);
});

test("PULL rejects path traversal and oversized reads", () => {
  const root = new URL("../../examples/arithmetic-books/books/", import.meta.url);
  const registry = createBookRegistry(root);
  const authorize = () => true;
  assert.throws(() => registry.pull({ bookId: "aar-001", relativePath: "../manifest.json", authorize }), /Invalid book-relative path/);
  assert.throws(() => registry.pull({ bookId: "aar-001", relativePath: "README.md", authorize, maxBytes: 1 }), /size limit/);
});
