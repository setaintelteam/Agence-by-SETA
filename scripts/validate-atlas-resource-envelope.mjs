import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/atlas/resource-envelope/1.0.0.schema.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
const valid = readJson("../examples/atlas/resource-envelope-test-1.0.0.json");
const physicalClaim = readJson("../examples/atlas/resource-envelope-invalid-physical-claim-1.0.0.json");
const liveMode = readJson("../examples/atlas/resource-envelope-invalid-live-mode-1.0.0.json");

assert.equal(validate(valid), true, JSON.stringify(validate.errors));
assert.equal(validate(physicalClaim), false, "Physical hardware claims must be rejected");
assert.equal(validate(liveMode), false, "Live mode must be rejected by the test-only resource envelope");
console.log("ATLAS resource envelope schema and positive/negative fixtures passed.");
