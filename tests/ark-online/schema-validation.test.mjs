import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const root = process.cwd();
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), "utf8"));
}

test("ARK book catalogue fixture validates", () => {
  const schema = readJson("schemas/ark-online/book-catalogue/1.0.0.schema.json");
  const fixture = readJson("examples/ark-online/book-catalogue-1.0.0.json");
  assert.equal(ajv.compile(schema)(fixture), true);
});

test("ARK operation registry fixture validates", () => {
  const schema = readJson("schemas/ark-online/operation-registry/1.0.0.schema.json");
  const fixture = readJson("examples/ark-online/operation-registry-1.0.0.json");
  assert.equal(ajv.compile(schema)(fixture), true);
});

test("ARK book record fixture validates", () => {
  const schema = readJson("schemas/ark-online/book-record/1.0.0.schema.json");
  const fixture = readJson("examples/ark-online/book-record-1.0.0.json");
  assert.equal(ajv.compile(schema)(fixture), true);
});

test("A01 ARK book record fixture validates", () => {
  const schema = readJson("schemas/ark-online/book-record/1.0.0.schema.json");
  const fixture = readJson("examples/ark-online/a01-book-record-1.0.0.json");
  const isolatedAjv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(isolatedAjv);
  assert.equal(isolatedAjv.compile(schema)(fixture), true);
});
