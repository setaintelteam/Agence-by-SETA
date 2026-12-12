import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(readFileSync(new URL("../schemas/book-manifest/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/book-manifest/agence-book-os-core-1.0.0.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);
let failures = 0;

function expect(name, value, shouldBeValid) {
  const valid = validate(value);
  if (valid !== shouldBeValid) {
    failures += 1;
    console.error("FAIL:", name, shouldBeValid ? validate.errors : "unexpectedly validated");
  } else {
    console.log("PASS:", name);
  }
}

expect("valid Book-OS manifest fixture", fixture, true);
expect("reject unsupported manifest version", { ...fixture, manifest_version: "9.0.0" }, false);
expect("reject malformed semantic version", { ...fixture, version: "latest" }, false);
expect("reject uppercase book identifier", { ...fixture, book_id: "Agence.Book" }, false);
expect("reject duplicate capabilities", { ...fixture, capabilities: ["book.read", "book.read"] }, false);
expect("reject undeclared manifest properties", { ...fixture, execute: true }, false);
expect("reject unsafe execution default", { ...fixture, trust: { ...fixture.trust, execution_default: "automatic" } }, false);
expect("reject unsupported digest algorithm", { ...fixture, trust: { ...fixture.trust, digest: { ...fixture.trust.digest, algorithm: "custom-arithmetic" } } }, false);
expect("reject dependency without version range", { ...fixture, dependencies: [{ book_id: "agence.skills.core" }] }, false);
expect("reject invalid locale", { ...fixture, locales: ["english"] }, false);

if (failures > 0) process.exit(1);
console.log("All Book Manifest schema cases passed.");
