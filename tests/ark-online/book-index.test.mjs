import test from "node:test";
import assert from "node:assert/strict";
import { createBookIndex, executeBookCommand } from "../../src/ark-online/book-index.mjs";
import { parseBookCommand } from "../../src/ark-online/command-engine.mjs";

const books = [
  { book_id: "DOG-BOOK-001", title: "Canine Vitalistics", domain: "canine", description: "Dog behavior, welfare and aging.", tags: ["dog", "welfare"], sections: ["mobility", "scent"] },
  { book_id: "HUMAN-BOOK-001", title: "Human Vitalistics", domain: "human", description: "Human aging and healthspan.", tags: ["human", "healthspan"], sections: ["organs", "survival"] }
];

test("lists registered books", () => assert.equal(createBookIndex(books).list().length, 2));
test("pulls an exact book ID", () => assert.equal(createBookIndex(books).pull("DOG-BOOK-001").title, "Canine Vitalistics"));
test("returns null for unknown book", () => assert.equal(createBookIndex(books).pull("MISSING"), null));
test("finds books by all query terms", () => assert.deepEqual(createBookIndex(books).find("dog welfare").map(x => x.book_id), ["DOG-BOOK-001"]));
test("rejects duplicate book IDs", () => assert.throws(() => createBookIndex([books[0], books[0]]), /Duplicate/));
test("executes PULL as read-only lookup", () => {
  const result = executeBookCommand(parseBookCommand("PULL DOG-BOOK-001"), createBookIndex(books));
  assert.equal(result.status, "found");
  assert.equal(result.record.book_id, "DOG-BOOK-001");
});
test("FIND command returns catalogue matches", () => {
  const result = executeBookCommand(parseBookCommand('FIND "human healthspan"'), createBookIndex(books));
  assert.deepEqual(result.records.map(x => x.book_id), ["HUMAN-BOOK-001"]);
});
test("PUSH remains an uncommitted draft", () => {
  const result = executeBookCommand(parseBookCommand("PUSH observation book_id=DOG-BOOK-001"), createBookIndex(books));
  assert.equal(result.status, "draft_only");
  assert.equal(result.committed, false);
});
test("does not execute unsupported write or export commands", () => {
  assert.throws(() => executeBookCommand({ command: "EXPORT", target_id: "DOG-BOOK-001" }, createBookIndex(books)), /not supported/);
});
