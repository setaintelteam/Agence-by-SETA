import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../schemas/science-motion");
const examplesRoot = path.resolve(here, "../../examples/science-motion/contracts");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const schemaFiles = fs.readdirSync(root).map((name) => path.join(root, name, "1.0.0.schema.json"));
test("all eight Science Motion contracts compile as Draft 2020-12 schemas", () => {
  assert.equal(schemaFiles.length, 8);
  for (const file of schemaFiles) assert.doesNotThrow(() => ajv.compile(JSON.parse(fs.readFileSync(file, "utf8"))), file);
});
test("each schema rejects an empty object", () => {
  for (const file of schemaFiles) {
    const validate = ajv.compile(JSON.parse(fs.readFileSync(file, "utf8")));
    assert.equal(validate({}), false, path.basename(path.dirname(file)));
  }
});
test("contract identifiers and schema versions are stable", () => {
  for (const file of schemaFiles) {
    const schema = JSON.parse(fs.readFileSync(file, "utf8"));
    assert.match(schema.$id, /^urn:seta:science-motion:[a-z-]+:1\.0\.0$/);
    assert.equal(schema.properties.schema_version.const, "1.0.0");
    assert.equal(schema.additionalProperties, false);
  }
});

test("all eight synthetic contract fixtures validate against their matching schemas", () => {
  const files = fs.readdirSync(root);
  assert.equal(files.length, 8);
  for (const directory of files) {
    const schema = JSON.parse(fs.readFileSync(path.join(root, directory, "1.0.0.schema.json"), "utf8"));
    const fixture = JSON.parse(fs.readFileSync(path.join(examplesRoot, `${directory}-example-1.0.0.json`), "utf8"));
    const validate = ajv.compile(schema);
    assert.equal(validate(fixture), true, `${directory}: ${JSON.stringify(validate.errors)}`);
  }
});
