function normalize(value) {
  return String(value ?? "").trim().toLocaleLowerCase("en-US");
}

export function createBookIndex(books) {
  if (!Array.isArray(books)) throw new TypeError("Books must be an array");
  const byId = new Map();
  for (const book of books) {
    if (!book || typeof book.book_id !== "string" || !book.book_id.trim()) {
      throw new TypeError("Every book requires a non-empty book_id");
    }
    if (byId.has(book.book_id)) throw new Error(`Duplicate book_id: ${book.book_id}`);
    if (typeof book.title !== "string" || !book.title.trim()) {
      throw new TypeError(`Book ${book.book_id} requires a title`);
    }
    byId.set(book.book_id, Object.freeze({ ...book }));
  }

  const list = () => [...byId.values()].map((book) => ({ ...book }));
  const pull = (bookId) => {
    const book = byId.get(bookId);
    return book ? { ...book } : null;
  };
  const find = (query) => {
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    if (terms.length === 0) return [];
    return [...byId.values()]
      .filter((book) => {
        const haystack = normalize([
          book.book_id, book.title, book.domain, book.description,
          ...(book.tags ?? []), ...(book.sections ?? [])
        ].join(" "));
        return terms.every((term) => haystack.includes(term));
      })
      .map((book) => ({ ...book }));
  };

  return Object.freeze({ list, pull, find });
}

/**
 * Execute only read-only catalogue commands. PUSH is returned as an uncommitted
 * draft descriptor; this module has no persistence, network or authorization.
 */
export function executeBookCommand(command, index) {
  if (!command || typeof command.command !== "string") {
    throw new TypeError("A parsed command is required");
  }
  if (!index || typeof index.pull !== "function" || typeof index.find !== "function") {
    throw new TypeError("A valid book index is required");
  }

  if (command.command === "OPEN" || command.command === "PULL") {
    const record = index.pull(command.target_id);
    if (!record) return { status: "not_found", target_id: command.target_id };
    return { status: "found", record };
  }
  if (command.command === "FIND") {
    return { status: "found", records: index.find(command.query) };
  }
  if (command.command === "PUSH") {
    return {
      status: "draft_only",
      record_type: command.record_type,
      fields: { ...command.fields },
      committed: false,
      requires_authorized_review: true
    };
  }
  throw new Error(`Command is not supported by the local book index: ${command.command}`);
}
