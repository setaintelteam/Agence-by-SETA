import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { fetchModelCardArtifact } from "../src/providers/huggingface/model-card-intake.mjs";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/huggingface-model-card-artifact/1.0.0.schema.json");
const fixture = readJson("../examples/huggingface-discovery/model-card-artifact-synthetic-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
assert.equal(fixture.content_bytes, Buffer.byteLength(fixture.content, "utf8"));
assert.equal(fixture.content_sha256, createHash("sha256").update(fixture.content, "utf8").digest("hex"));
const fakeFetch = async () => ({
  ok: true, status: 200, headers: { get: () => "text/markdown" },
  text: async () => "# Test card"
});
const artifact = await fetchModelCardArtifact({
  modelId: "example-org/example-model",
  revision: "0123456789abcdef0123456789abcdef01234567",
  observedAt: fixture.observed_at,
  fetchImpl: fakeFetch
});
assert.equal(validate(artifact), true, JSON.stringify(validate.errors));
const unsafe = structuredClone(fixture);
unsafe.trust_state = "trusted";
assert.equal(validate(unsafe), false);
console.log("Hugging Face model card artifact schema and quarantine checks passed.");
