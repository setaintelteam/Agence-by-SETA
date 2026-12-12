import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import { validateWorksheet, runWorksheet } from "../src/books/arithmetic-runtime.mjs";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/arithmetic-worksheet/1.0.0.schema.json");
const worksheet = readJson("../examples/arithmetic-worksheets/engagement-rate-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
const validateSchema = ajv.compile(schema);
assert.equal(validateSchema(worksheet), true, JSON.stringify(validateSchema.errors));
assert.equal(validateWorksheet(worksheet).valid, true);
const result = runWorksheet(worksheet, { impressions: 1000, reactions: 80, comments: 10, shares: 10 });
assert.equal(result.value, 10);
assert.equal(result.status, "computed_offline");
console.log("PASS: arithmetic worksheet JSON Schema and offline reference calculation.");
