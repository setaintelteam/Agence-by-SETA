import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import { validateWorksheet, runWorksheet } from "../src/books/arithmetic-runtime.mjs";

const readJson = (relative) => JSON.parse(readFileSync(new URL(relative, import.meta.url), "utf8"));
const manifestSchema = readJson("../schemas/book-manifest/1.0.0.schema.json");
const worksheetSchema = readJson("../schemas/arithmetic-worksheet/1.0.0.schema.json");
const arithmeticCatalogue = readJson("../examples/arithmetic-books/catalogue-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
const validateManifest = ajv.compile(manifestSchema);
const validateWorksheetSchema = ajv.compile(worksheetSchema);
const arithmeticIds = new Set(arithmeticCatalogue.books.map((book) => book.book_id));

const packages = [
  {
    manifest: "../books/vitalistics/manifest.json",
    content: "../books/vitalistics/VITALISTICS-001.md",
    worksheet: "../examples/arithmetic-worksheets/vitalistics-cohort-survival-1.0.0.json",
    expected: 25,
    inputs: { initial_count: 200, observed_count: 50 },
    invalidInputs: { initial_count: 0, observed_count: 50 }
  },
  {
    manifest: "../books/continuity/manifest.json",
    content: "../books/continuity/CONTINUITY-001.md",
    worksheet: "../examples/arithmetic-worksheets/continuity-availability-1.0.0.json",
    expected: 90,
    inputs: { acceptable_time: 90, eligible_time: 100 },
    invalidInputs: { acceptable_time: 90, eligible_time: 0 }
  }
];

for (const item of packages) {
  assert.equal(existsSync(new URL(item.content, import.meta.url)), true, `missing book content: ${item.content}`);
  const manifest = readJson(item.manifest);
  assert.equal(validateManifest(manifest), true, JSON.stringify(validateManifest.errors));
  assert.equal(manifest.trust.execution_default, "read_only");
  assert.equal(manifest.trust.signature.required_for_execution, true);
  assert.equal(manifest.trust.signature.key_reference, null);
  assert.equal(manifest.trust.provenance_ref, "SETA-VERA:pending");
  for (const dependency of manifest.dependencies) {
    assert.equal(arithmeticIds.has(dependency.book_id), true, `unresolved dependency: ${dependency.book_id}`);
  }
  console.log(`PASS: ${manifest.book_id} manifest, trust defaults and dependencies`);

  const worksheet = readJson(item.worksheet);
  assert.equal(validateWorksheetSchema(worksheet), true, JSON.stringify(validateWorksheetSchema.errors));
  assert.equal(validateWorksheet(worksheet).valid, true);
  const result = runWorksheet(worksheet, item.inputs);
  assert.equal(result.status, "computed_offline");
  assert.equal(result.deterministic, true);
  assert.equal(result.value, item.expected);
  assert.throws(() => runWorksheet(worksheet, item.invalidInputs), { code: "INPUT_OUT_OF_RANGE" });
  console.log(`PASS: ${worksheet.worksheet_id} schema, replay vector and invalid-input rejection`);
}

console.log("All Vitalistics and Continuity book package checks passed.");
