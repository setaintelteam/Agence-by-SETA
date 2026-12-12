# Agence Book Runtime 001

**Status:** prototype implementation on Sprint 005 branch  
**Execution mode:** local, offline, read-only  
**Trust boundary:** verified package integrity is not signer authentication; package content is never executed.

## Purpose

Load a versioned book package, validate its manifest and package integrity, parse Markdown into searchable passages, and return bounded excerpts with stable source references.

## Public API

```js
import { loadBookPackage, searchBook } from "./src/book-runtime/index.mjs";

const book = await loadBookPackage("./examples/book-package/agence-book-os-core");
const matches = searchBook(book, "read-only package", { limit: 10 });
```

## Loading pipeline

1. Verify the package index and every indexed payload using the Sprint 004 verifier.
2. Reject missing, extra, symlinked, non-regular, or out-of-root files.
3. Validate `book.json` against Book Manifest schema 1.0.0.
4. Confirm manifest identity equals the integrity index package identity.
5. Resolve the declared content root within the package.
6. Read Markdown files only; split them into heading-scoped paragraphs.
7. Return immutable metadata and passage records.

## Search contract

- Case-insensitive token matching.
- Query length: 2–300 characters.
- Result limit: 1–50, default 10.
- Each result includes book ID, title, version, relative path, heading, paragraph index, bounded excerpt, matched terms, simple match ratio, and source reference.
- Ranking is deterministic: match ratio, path, then paragraph index.
- This is lexical retrieval, not semantic/vector search.

## Safety and limitations

- No JavaScript, shell, model, skill, macro, or embedded instruction execution.
- No network calls or hosted model inference.
- Markdown is treated as text; links are not fetched.
- Search scores are simple lexical ratios, not confidence or truth scores.
- Integrity verification does not authenticate publisher identity.
- No permissions database, user identity, revocation, or console.seta endpoint is included yet.
- Markdown parser is intentionally minimal; tables, code fences and rich document semantics are preserved as text, not structurally interpreted.

## Acceptance tests

- Valid package loads and metadata is returned.
- Search returns excerpt and stable source reference.
- Empty/oversized queries and out-of-range result limits are rejected.
- Tampered package is rejected before parsing.
- Content root traversal is rejected.
