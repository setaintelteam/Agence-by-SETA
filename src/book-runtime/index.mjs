import { readFile, readdir, lstat, realpath } from "node:fs/promises";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import { verifyBookPackage } from "../../scripts/verify-book-package.mjs";

const manifestSchema = JSON.parse(await readFile(
  new URL("../../schemas/book-manifest/1.0.0.schema.json", import.meta.url), "utf8"
));
const validateManifest = new Ajv2020({ allErrors: true, strict: true }).compile(manifestSchema);

function tokenize(value) {
  return value.toLocaleLowerCase("en").match(/[\p{L}\p{N}_-]+/gu) ?? [];
}
function safeInside(root, relative) {
  const resolved = path.resolve(root, relative);
  if (!resolved.startsWith(root + path.sep)) throw new Error("Content path escapes package root");
  return resolved;
}
async function listMarkdown(directory, root, out = []) {
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const full = path.join(directory, item.name);
    if (item.isSymbolicLink()) throw new Error("Symlinks are not permitted in book content");
    if (item.isDirectory()) await listMarkdown(full, root, out);
    else if (item.isFile() && /\.md$/i.test(item.name)) out.push(path.relative(root, full).split(path.sep).join("/"));
    else if (!item.isFile()) throw new Error("Unsupported book content entry");
  }
  return out;
}
function splitMarkdown(text) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const chunks = [];
  let heading = "Untitled section";
  let paragraph = [];
  let paragraphIndex = 0;
  const flush = () => {
    const body = paragraph.join("\n").trim();
    if (body) chunks.push({ heading, paragraph_index: paragraphIndex++, text: body });
    paragraph = [];
  };
  for (const line of lines) {
    const h = line.match(/^#{1,6}\s+(.+)$/);
    if (h) { flush(); heading = h[1].trim(); paragraphIndex = 0; }
    else if (!line.trim()) flush();
    else paragraph.push(line);
  }
  flush();
  return chunks;
}

export async function loadBookPackage(packageDirectory) {
  const integrity = await verifyBookPackage(packageDirectory);
  const root = await realpath(packageDirectory);
  const manifestPath = safeInside(root, "book.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  if (!validateManifest(manifest)) {
    const detail = (validateManifest.errors ?? []).map((e) => (e.instancePath || "/") + " " + e.message).join("; ");
    throw new Error("Invalid book manifest: " + detail);
  }
  if (manifest.book_id !== integrity.package_id) throw new Error("Manifest and integrity index identity mismatch");
  const contentRoot = safeInside(root, manifest.content_root);
  const stat = await lstat(contentRoot);
  if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error("Book content root must be a real directory");
  const paths = (await listMarkdown(contentRoot, root)).sort();
  if (paths.length === 0) throw new Error("Book package contains no Markdown content");
  const sections = [];
  for (const relativePath of paths) {
    const absolute = safeInside(root, relativePath);
    const content = await readFile(absolute, "utf8");
    for (const section of splitMarkdown(content)) {
      sections.push({ path: relativePath, ...section });
    }
  }
  return Object.freeze({
    book: Object.freeze({
      book_id: manifest.book_id,
      title: manifest.title,
      version: manifest.version,
      language: manifest.language,
      summary: manifest.summary
    }),
    integrity: Object.freeze(integrity),
    sections: Object.freeze(sections.map((section) => Object.freeze(section)))
  });
}

export function searchBook(loadedBook, query, options = {}) {
  if (!loadedBook || !Array.isArray(loadedBook.sections)) throw new TypeError("Expected a loaded Book Runtime package");
  if (typeof query !== "string" || query.trim().length < 2 || query.length > 300) {
    throw new TypeError("Search query must contain 2–300 characters");
  }
  const limit = options.limit ?? 10;
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) throw new RangeError("limit must be an integer from 1 to 50");
  const terms = [...new Set(tokenize(query))];
  if (terms.length === 0) return [];
  const results = [];
  for (const section of loadedBook.sections) {
    const haystack = section.text.toLocaleLowerCase("en");
    const matched = terms.filter((term) => haystack.includes(term));
    if (matched.length === 0) continue;
    results.push({
      book_id: loadedBook.book.book_id,
      title: loadedBook.book.title,
      version: loadedBook.book.version,
      path: section.path,
      heading: section.heading,
      paragraph_index: section.paragraph_index,
      excerpt: section.text.length > 600 ? section.text.slice(0, 597) + "..." : section.text,
      matched_terms: matched,
      score: matched.length / terms.length,
      source_ref: loadedBook.book.book_id + "@" + loadedBook.book.version + ":" + section.path + "#" + encodeURIComponent(section.heading)
    });
  }
  return results.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path) || a.paragraph_index - b.paragraph_index).slice(0, limit);
}
