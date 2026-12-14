import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/vitalistics/research-record/1.0.0.schema.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
const valid = readJson("../examples/vitalistics/research-record-synthetic-valid-1.0.0.json");
const missingUnit = readJson("../examples/vitalistics/research-record-invalid-missing-unit-1.0.0.json");
const privateClass = readJson("../examples/vitalistics/research-record-invalid-private-class-1.0.0.json");

assert.equal(validate(valid), true, JSON.stringify(validate.errors));
assert.equal(validate(missingUnit), false, "A research quantity must declare its unit");
assert.equal(validate(privateClass), false, "Private personal records must not enter public research fixtures");
console.log("Vitalistics research-record schema and synthetic positive/negative fixtures passed.");
