import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const requestSchema = readJson("../schemas/console-api/request/1.0.0.schema.json");
const responseSchema = readJson("../schemas/console-api/response/1.0.0.schema.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validateRequest = ajv.compile(requestSchema);
const validateResponse = ajv.compile(responseSchema);

const validSubmit = readJson("../examples/console-api/submit-request-valid-1.0.0.json");
const validStatusRead = readJson("../examples/console-api/status-read-request-valid-1.0.0.json");
const invalidCancel = readJson("../examples/console-api/cancel-request-invalid-missing-idempotency-1.0.0.json");
const validResponse = readJson("../examples/console-api/accepted-response-valid-1.0.0.json");
const invalidResponse = readJson("../examples/console-api/invalid-response-outcome-1.0.0.json");

assert.equal(validateRequest(validSubmit), true, JSON.stringify(validateRequest.errors));
assert.equal(validateRequest(validStatusRead), true, JSON.stringify(validateRequest.errors));
assert.equal(validateRequest(invalidCancel), false, "Mutating cancel request must require an idempotency key");
assert.equal(validateResponse(validResponse), true, JSON.stringify(validateResponse.errors));
assert.equal(validateResponse(invalidResponse), false, "Unknown response outcomes must be rejected");

console.log("Agence Console API request/response schemas and positive/negative fixtures passed.");
