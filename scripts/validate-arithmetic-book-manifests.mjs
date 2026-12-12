import { existsSync, readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";

const root = new URL("../", import.meta.url);
const readJson = (relative) => JSON.parse(readFileSync(new URL(relative, root), "utf8"));
const schema = readJson("schemas/book-manifest/1.0.0.schema.json");
const catalogue = readJson("examples/arithmetic-books/catalogue-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);
const failures = [];
const expected = new Map(catalogue.books.map((book) => [book.book_id, book]));
const manifests = [];

function normalizeSummary(value) { return typeof value === "string" ? value.trim().replace(/[.。]$/, "") : value; }

function check(condition, message) {
  if (!condition) failures.push(message);
}

function hasAcyclicDependencies(items) {
  const byId = new Map(items.map((item) => [item.book_id, item]));
  const visiting = new Set();
  const visited = new Set();
  function visit(id) {
    if (visiting.has(id)) return false;
    if (visited.has(id)) return true;
    const item = byId.get(id);
    if (!item) return false;
    visiting.add(id);
    for (const dependency of item.dependencies) {
      if (!visit(dependency.book_id)) return false;
    }
    visiting.delete(id);
    visited.add(id);
    return true;
  }
  return [...byId.keys()].every(visit);
}

for (const book of catalogue.books) {
  const directory = book.book_id.toUpperCase();
  const manifestPath = `examples/arithmetic-books/books/${directory}/book.manifest.json`;
  const contentPath = `examples/arithmetic-books/books/${directory}/content/README.md`;
  try {
    const manifest = readJson(manifestPath);
    manifests.push(manifest);
    check(validate(manifest), `${book.book_id}: schema invalid: ${JSON.stringify(validate.errors)}`);
    check(manifest.book_id === book.book_id, `${book.book_id}: manifest ID mismatch`);
    check(manifest.title === book.title, `${book.book_id}: title mismatch`);
    check(manifest.version === book.version, `${book.book_id}: version mismatch`);
    check(normalizeSummary(manifest.summary) === normalizeSummary(book.scope), `${book.book_id}: scope/summary mismatch`);
    check(existsSync(new URL(contentPath, root)), `${book.book_id}: content root README missing`);
    const actual = manifest.dependencies.map((item) => item.book_id).sort();
    const declared = book.dependencies.slice().sort();
    check(JSON.stringify(actual) === JSON.stringify(declared), `${book.book_id}: dependency mismatch`);
    console.log(`PASS: ${book.book_id} manifest, catalogue and content root`);
  } catch (error) {
    failures.push(`${book.book_id}: ${error.message}`);
  }
}

check(manifests.length === 12, `expected 12 manifests, found ${manifests.length}`);
check(new Set(manifests.map((item) => item.book_id)).size === manifests.length, "duplicate book IDs");
check(manifests.every((item) => item.dependencies.every((dependency) => expected.has(dependency.book_id))), "unknown dependency reference");
check(hasAcyclicDependencies(manifests), "dependency graph contains a cycle or missing node");

const cyclic = [
  { book_id: "cycle-a", dependencies: [{ book_id: "cycle-b" }] },
  { book_id: "cycle-b", dependencies: [{ book_id: "cycle-a" }] }
];
check(!hasAcyclicDependencies(cyclic), "cycle detector accepted cyclic fixture");

if (failures.length) {
  for (const failure of failures) console.error("FAIL:", failure);
  process.exit(1);
}
console.log("All twelve arithmetic book manifests and dependency checks passed.");
