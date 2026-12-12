import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import path from "node:path";

const BOOK_ID = /^[a-z0-9][a-z0-9._-]{2,99}$/;
const BOOK_SCHEMA = JSON.parse(readFileSync(new URL("../../schemas/book-manifest/1.0.0.schema.json", import.meta.url), "utf8"));
const validateBookManifest = new Ajv2020({ allErrors: true, strict: true }).compile(BOOK_SCHEMA);

function within(parent, child) {
  const relative = path.relative(parent, child);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

export function loadBookPackage(booksRoot, bookId, directoryName = bookId) {
  if (typeof bookId !== "string" || !BOOK_ID.test(bookId)
    || typeof directoryName !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{2,99}$/.test(directoryName)) {
    throw new TypeError("Invalid book ID");
  }
  const root = realpathSync(booksRoot);
  const packagePath = realpathSync(path.join(root, directoryName));
  if (!within(root, packagePath) || !statSync(packagePath).isDirectory()) {
    throw new Error("Book package path escapes registry root or is not a directory");
  }
  const canonicalManifest = path.join(packagePath, "book.manifest.json");
  const manifestPath = realpathSync(existsSync(canonicalManifest) ? canonicalManifest : path.join(packagePath, "manifest.json"));
  if (!within(packagePath, manifestPath)) throw new Error("Manifest path escapes package root");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  if (path.basename(manifestPath) === "book.manifest.json" && !validateBookManifest(manifest)) {
    throw new Error(`Book manifest schema invalid: ${JSON.stringify(validateBookManifest.errors)}`);
  }
  if (manifest.manifest_version !== "1.0.0" || manifest.book_id !== bookId) {
    throw new Error("Manifest version or book ID does not match requested package");
  }
  if (!Array.isArray(manifest.dependencies) || !Array.isArray(manifest.capabilities)) {
    throw new Error("Manifest dependencies and capabilities must be arrays");
  }
  const contentPath = realpathSync(path.join(packagePath, manifest.content_root));
  if (!within(packagePath, contentPath) || !statSync(contentPath).isDirectory()) {
    throw new Error("Content root escapes package or is not a directory");
  }
  // Unsigned packages remain inert and read-only. This loader never executes book content.
  const trustedForExecution = false;
  return Object.freeze({
    manifest: Object.freeze(manifest),
    packagePath,
    contentPath,
    trustStatus: manifest.trust?.signature?.key_reference ? "signature_unverified" : "unsigned",
    executionAllowed: trustedForExecution && manifest.trust?.execution_default !== "read_only"
  });
}

export function createBookRegistry(booksRoot) {
  const root = realpathSync(booksRoot);
  const entries = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^[A-Za-z0-9][A-Za-z0-9._-]{2,99}$/.test(entry.name))
    .map((entry) => {
      const packagePath = path.join(root, entry.name);
      const canonical = path.join(packagePath, "book.manifest.json");
      const manifestPath = existsSync(canonical) ? canonical : path.join(packagePath, "manifest.json");
      const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
      return loadBookPackage(root, manifest.book_id, entry.name);
    })
    .sort((a, b) => a.manifest.book_id.localeCompare(b.manifest.book_id));
  const byId = new Map(entries.map((entry) => [entry.manifest.book_id, entry]));
  if (byId.size !== entries.length) throw new Error("Duplicate book IDs detected");

  const visiting = new Set();
  const visited = new Set();
  function visit(id) {
    if (visiting.has(id)) throw new Error(`Dependency cycle detected at ${id}`);
    if (visited.has(id)) return;
    const entry = byId.get(id);
    if (!entry) throw new Error(`Missing book dependency: ${id}`);
    visiting.add(id);
    for (const dependency of entry.manifest.dependencies) {
      if (!byId.has(dependency.book_id)) throw new Error(`Missing book dependency: ${dependency.book_id}`);
      visit(dependency.book_id);
    }
    visiting.delete(id);
    visited.add(id);
  }
  for (const id of byId.keys()) visit(id);

  return Object.freeze({
    list: () => entries.map(({ manifest }) => ({
      book_id: manifest.book_id,
      title: manifest.title,
      version: manifest.version,
      dependencies: manifest.dependencies.map((item) => item.book_id),
      trust_status: byId.get(manifest.book_id).trustStatus,
      execution_allowed: false
    })),
    get: (id) => byId.get(id) ?? null,
    pull: ({ bookId, relativePath = "README.md", authorize, maxBytes = 262144 }) => {
      const entry = byId.get(bookId);
      if (!entry) throw new Error("Unknown book ID");
      if (typeof authorize !== "function" || authorize({ operation: "book.pull", book_id: bookId, relative_path: relativePath }) !== true) {
        throw new Error("Book pull denied by access policy");
      }
      if (typeof relativePath !== "string" || path.isAbsolute(relativePath)
        || relativePath.split(/[\/\\]/).some((part) => part === ".." || part === "")) {
        throw new Error("Invalid book-relative path");
      }
      const filePath = realpathSync(path.join(entry.contentPath, relativePath));
      if (!within(entry.contentPath, filePath) || !statSync(filePath).isFile()) {
        throw new Error("Requested path is not an allowed book file");
      }
      const size = statSync(filePath).size;
      if (!Number.isSafeInteger(maxBytes) || maxBytes < 1 || size > maxBytes) {
        throw new Error("Book pull exceeds configured size limit");
      }
      return Object.freeze({
        book_id: bookId,
        version: entry.manifest.version,
        relative_path: relativePath,
        content: readFileSync(filePath, "utf8"),
        trust_status: entry.trustStatus,
        execution_allowed: false
      });
    },
    search: (query) => {
      const needle = String(query).trim().toLocaleLowerCase("en");
      if (!needle) return [];
      const matches = [];
      for (const entry of entries) {
        const chapterFile = path.join(entry.contentPath, "README.md");
        let content = "";
        try { content = readFileSync(chapterFile, "utf8"); } catch { continue; }
        if (content.toLocaleLowerCase("en").includes(needle)
          || entry.manifest.title.toLocaleLowerCase("en").includes(needle)) {
          matches.push({ book_id: entry.manifest.book_id, title: entry.manifest.title });
        }
      }
      return matches;
    }
  });
}
