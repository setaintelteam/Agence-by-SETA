import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createBookIndex, executeBookCommand } from "../../src/ark-online/book-index.mjs";
import { readMarkdownExcerpt } from "../../src/ark-online/markdown-retrieval.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const readJson = async (relative) => JSON.parse(await readFile(new URL(relative, new URL("../../", import.meta.url)), "utf8"));

for (const bookId of ["SETA-ARITH-A03", "SETA-ARITH-A04"]) {
  test(bookId + " is registered with a canonical English edition", async () => {
    const catalogue = await readJson("examples/ark-online/book-catalogue-1.0.0.json");
    const recordPath = bookId === "SETA-ARITH-A03"
      ? "examples/ark-online/a03-book-record-1.0.0.json"
      : "examples/ark-online/a04-book-record-1.0.0.json";
    const record = await readJson(recordPath);
    const entry = catalogue.books.find((book) => book.book_id === bookId);
    assert.ok(entry);
    assert.equal(entry.visibility, "public");
    assert.equal(entry.canonical_path, record.content.editions.en);
    assert.equal(record.status, "draft");
    assert.equal(record.content.edition_set[0], "en");
    await access(new URL(record.content.editions.en, new URL("../../", import.meta.url)));
    await access(new URL(record.content.canonical_test_vectors, new URL("../../", import.meta.url)));
  });

  test(bookId + " can be found, pulled and retrieved as bounded Markdown", async () => {
    const catalogue = await readJson("examples/ark-online/book-catalogue-1.0.0.json");
    const index = createBookIndex(catalogue.books);
    const pulled = executeBookCommand({ command: "PULL", target_id: bookId }, index);
    assert.equal(pulled.status, "found");
    const excerpt = await readMarkdownExcerpt({
      root,
      relativePath: pulled.record.canonical_path,
      startLine: 1,
      maxLines: 5
    });
    assert.equal(excerpt.status, "found");
    assert.ok(excerpt.content.startsWith("# "));
  });
}
