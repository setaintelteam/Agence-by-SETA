import { existsSync, readFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";

const root = new URL("../", import.meta.url);
const readJson = (relative) => JSON.parse(readFileSync(new URL(relative, root), "utf8"));
const schema = readJson("schemas/book-manifest/1.0.0.schema.json");
const catalogue = readJson("examples/arithmetic-books/catalogue-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);
const failures = [];
const expected = new Map(catalogue.books.map((book) => [book.book_id.toLowerCase(), book]));

function check(condition, message) {
  if (!condition) failures.push(message);
}

function hasAcyclicDependencies(manifests) {
  const byId = new Map(manifests.map((manifest) => [manifest.book_id, manifest]));
  const visiting = new Set();
  const visited = new Set();
  function visit(id) {
    if (visiting.has(id)) return false;
    if (visited.has(id)) return true;
    const manifest = byId.get(id);
    if (!manifest) return false;
    visiting.add(id);
    for (const dependency of manifest.dependencies) {
      if (!visit(dependency.book_id)) return false;
    }
    visiting.delete(id);
    visited.add(id);
    return true;
  }
  return [...byId.keys()].every(visit);
}

const manifests = [];
for (const book of catalogue.books) {
  const id = book.book_id;
  const relative = `examples/arithmetic-books/books/${id}/book.manifest.json`;
  const content = `examples/arithmetic-books/books/${id}/content/README.md`;
  try {
    const manifest = readJson(relative);
    manifests.push(manifest);
    check(validate(manifest), `${id}: schema invalid: ${JSON.stringify(validate.errors)}`);
    check(manifest.book_id === id.toLowerCase(), `${id}: manifest ID mismatch`);
    check(manifest.title === book.title, `${id}: title mismatch`);
    check(manifest.version === book.version, `${id}: version mismatch`);
    check(manifest.summary === book.scope, `${id}: scope/summary mismatch`);
    check(existsSync(resolve(new URL("../", import.meta.url).pathname, content)), `${id}: content root README missing`);
    const actualDependencies = manifest.dependencies.map((dependency) => dependency.book_id).sort();
    const expectedDependencies = book.dependencies.map((dependency) => dependency.toLowerCase()).sort();
    check(JSON.stringify(actualDependencies) === JSON.stringify(expectedDependencies), `${id}: dependency mismatch`);
    console.log(`PASS: ${id} manifest, catalogue and content root`);
  } catch (error) {
    failures.push(`${id}: ${error.message}`);
  }
}

check(manifests.length === 12, `expected 12 manifests, found ${manifests.length}`);
check(new Set(manifests.map((manifest) => manifest.book_id)).size === manifests.length, "duplicate manifest IDs");
check(manifests.every((manifest) => manifest.dependencies.every((dependency) => expected.has(dependency.book_id))), "manifest references an unknown book");
check(hasAcyclicDependencies(manifests), "book dependency graph contains a cycle or missing node");

const cyclicFixture = [
  { book_id: "cycle-a", dependencies: [{ book_id: "cycle-b" }] },
  { book_id: "cycle-b", dependencies: [{ book_id: "cycle-a" }] }
];
check(!hasAcyclicDependencies(cyclicFixture), "cycle detector accepted a cyclic fixture");

if (failures.length) {
  for (const failure of failures) console.error("FAIL:", failure);
  process.exit(1);
}
console.log("All twelve arithmetic book manifests and dependency checks passed.");
