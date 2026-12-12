import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { createBookIndex, executeBookCommand } from "../../src/ark-online/book-index.mjs";

const root = new URL("../../", import.meta.url);
const readJson = async (relative) => JSON.parse(await readFile(new URL(relative, root), "utf8"));

test("A01 is registered in the ARK catalogue", async () => {
  const catalogue = await readJson("examples/ark-online/book-catalogue-1.0.0.json");
  const book = catalogue.books.find((item) => item.book_id === "SETA-ARITH-A01");
  assert.ok(book, "A01 catalogue entry must exist");
  assert.equal(book.domain, "arithmetic");
  assert.equal(book.visibility, "public");
  assert.equal(book.canonical_path, "books/arithmetic/A01-counting-place-value-zero/en.md");
});

test("all four A01 language editions and worksheet exist", async () => {
  const record = await readJson("examples/ark-online/a01-book-record-1.0.0.json");
  for (const locale of ["en", "zh-Hans", "ja", "ko"]) {
    await access(new URL(record.content.editions[locale], root));
  }
  await access(new URL("books/arithmetic/A01-counting-place-value-zero/printable-board.md", root));
});

test("A01 book record has required ARK record fields", async () => {
  const record = await readJson("examples/ark-online/a01-book-record-1.0.0.json");
  assert.equal(record.record_id, "SETA-ARITH-A01-BOOK-001");
  assert.equal(record.book_id, "SETA-ARITH-A01");
  assert.equal(record.record_type, "book");
  assert.equal(record.status, "draft");
  assert.equal(record.provenance.source_type, "human_authored");
  assert.equal(record.access.classification, "public");
});

test("ARK read-only index can find and pull A01", async () => {
  const catalogue = await readJson("examples/ark-online/book-catalogue-1.0.0.json");
  const index = createBookIndex(catalogue.books);
  const found = executeBookCommand({ command: "FIND", query: "counting place-value" }, index);
  assert.equal(found.status, "found");
  assert.ok(found.records.some((book) => book.book_id === "SETA-ARITH-A01"));
  const pulled = executeBookCommand({ command: "PULL", target_id: "SETA-ARITH-A01" }, index);
  assert.equal(pulled.status, "found");
  assert.equal(pulled.record.title, "Counting, Place Value and Zero");
});
