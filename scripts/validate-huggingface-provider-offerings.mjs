import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { fetchProviderOfferings } from "../src/providers/huggingface/provider-offerings.mjs";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/huggingface-provider-offerings/1.0.0.schema.json");
const fixture = readJson("../examples/huggingface-discovery/provider-offerings-synthetic-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
assert.equal(fixture.offer_count, fixture.offers.length);
assert.equal(fixture.model_count, new Set(fixture.offers.map((offer) => offer.model_id)).size);
const fakeFetch = async () => ({
  ok: true, status: 200,
  text: async () => JSON.stringify({ data: [{
    id: "example-org/example-model",
    architecture: { input_modalities: ["text"], output_modalities: ["text"] },
    providers: [{ provider: "example-provider", status: "live", is_free: false, pricing: { input: 0.2, output: 0.8 } }]
  }] })
});
const snapshot = await fetchProviderOfferings({ fetchImpl: fakeFetch });
assert.equal(snapshot.offer_count, 1);
assert.equal(snapshot.model_count, 1);
assert.equal(snapshot.offers[0].cost_class, "metered");
assert.equal(validate(snapshot), true, JSON.stringify(validate.errors));
const invalid = structuredClone(fixture);
invalid.offers[0].uptime_last_day_percent = 101;
assert.equal(validate(invalid), false);
console.log("Hugging Face provider offering schema and synthetic adapter checks passed.");
