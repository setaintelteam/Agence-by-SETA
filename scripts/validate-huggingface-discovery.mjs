import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { discoverHubModels } from "../src/providers/huggingface/hub-discovery.mjs";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/huggingface-discovery-result/1.0.0.schema.json");
const modelCatalogSchema = readJson("../schemas/model-catalog/1.0.0.schema.json");
const fixture = readJson("../examples/huggingface-discovery/metadata-only-result-synthetic-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
ajv.addSchema(modelCatalogSchema);
const validate = ajv.compile(schema);
assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
const unsafe = structuredClone(fixture);
unsafe.records[0].deployment_mode = "local_runtime";
assert.equal(validate(unsafe), false);
const duplicate = structuredClone(fixture);
duplicate.records[0].license.review_status = "reviewed_compatible";
duplicate.records[0].lifecycle_state = "approved";
assert.equal(validate(duplicate), false);
const fakeFetch = async () => ({
  ok: true, status: 200, headers: { get: () => null },
  json: async () => [{ id: "example-org/example-model", sha: "0123456789abcdef0123456789abcdef01234567", pipeline_tag: "text-generation", tags: ["license:apache-2.0"], cardData: { license: "apache-2.0" } }]
});
const liveShape = await discoverHubModels({ maxPages: 1, limit: 5, observedAt: fixture.observed_at }, { fetchImpl: fakeFetch });
assert.equal(liveShape.model_count, 1);
assert.equal(validate(liveShape), true, JSON.stringify(validate.errors));
console.log("Hugging Face metadata discovery schema and synthetic adapter checks passed.");
