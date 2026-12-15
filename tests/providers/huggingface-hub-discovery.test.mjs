import test from "node:test";
import assert from "node:assert/strict";
import {
  buildHubModelListUrl, parseNextPageLink, normalizeHubModel,
  fetchHubModelsPage, discoverHubModels
} from "../../src/providers/huggingface/hub-discovery.mjs";

const model = (id, sha = "0123456789abcdef") => ({
  id, sha, author: id.split("/")[0], pipeline_tag: "text-generation",
  tags: ["transformers", "text-generation", "license:apache-2.0"],
  cardData: { license: "apache-2.0" }, downloads: 100, likes: 5,
  gated: false, library_name: "transformers",
  inferenceProviderMapping: { providerA: { status: "live" } }
});
const response = (data, link = null) => ({
  ok: true, status: 200, headers: { get: (name) => name.toLowerCase() === "link" ? link : null },
  json: async () => data
});

test("builds an allowlisted metadata-only Hub query", () => {
  const url = buildHubModelListUrl({ search: "math", pipelineTag: "text-generation", gated: false, limit: 20 });
  assert.equal(url.origin, "https://huggingface.co");
  assert.equal(url.pathname, "/api/models");
  assert.equal(url.searchParams.get("search"), "math");
  assert.equal(url.searchParams.get("pipeline_tag"), "text-generation");
  assert.equal(url.searchParams.get("gated"), "false");
  assert.equal(url.searchParams.get("limit"), "20");
  assert.throws(() => buildHubModelListUrl({ limit: 1000 }), /invalid_limit/);
  assert.throws(() => buildHubModelListUrl({ sort: "private" }), /unsupported_sort/);
});

test("rejects unsafe or malformed pagination links", () => {
  assert.equal(parseNextPageLink(null, "https://huggingface.co/api/models"), null);
  assert.equal(parseNextPageLink('<https://huggingface.co/api/models?cursor=abc>; rel="next"', "https://huggingface.co/api/models"), "https://huggingface.co/api/models?cursor=abc");
  assert.throws(() => parseNextPageLink('<https://attacker.example/api/models>; rel="next"', "https://huggingface.co/api/models"), /untrusted_pagination_link/);
});

test("normalizes metadata without approving license or enabling inference", () => {
  const record = normalizeHubModel(model("Qwen/Qwen-Math"));
  assert.equal(record.source.source_model_id, "Qwen/Qwen-Math");
  assert.equal(record.revision, "0123456789abcdef");
  assert.equal(record.license.identifier, "apache-2.0");
  assert.equal(record.license.review_status, "review_required");
  assert.equal(record.deployment_mode, "metadata_only");
  assert.equal(record.lifecycle_state, "discovered");
  assert.equal(record.metadata.downloads, 100);
});

test("keeps unknown revision and unknown modality confidence explicit", () => {
  const record = normalizeHubModel({ id: "example/unknown", tags: [] }, "2026-12-14T20:00:00.000Z");
  assert.equal(record.revision, null);
  assert.equal(record.metadata.modality_confidence, "unknown");
  assert.equal(record.license.review_status, "unknown");
});

test("fetch rejects non-Hub URLs and non-success responses", async () => {
  await assert.rejects(fetchHubModelsPage("https://attacker.example/api/models", { fetchImpl: async () => response([]) }), /untrusted_hub_url/);
  await assert.rejects(fetchHubModelsPage("https://huggingface.co/api/models", { fetchImpl: async () => ({ ok: false, status: 429 }) }), /huggingface_hub_http_429/);
});

test("discovers pages, deduplicates model revisions and obeys the page bound", async () => {
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(String(url));
    if (calls.length === 1) return response([model("org/model-a"), model("org/model-b")], '<https://huggingface.co/api/models?cursor=next>; rel="next"');
    return response([model("org/model-b"), model("org/model-c")]);
  };
  const result = await discoverHubModels({ limit: 10, maxPages: 2, observedAt: "2026-12-14T20:00:00.000Z" }, { fetchImpl });
  assert.equal(result.pages_fetched, 2);
  assert.equal(result.model_count, 3);
  assert.equal(calls.length, 2);
  assert.deepEqual(result.records.map((item) => item.source.source_model_id), ["org/model-a", "org/model-b", "org/model-c"]);
});

test("marks a bounded discovery incomplete when another page remains", async () => {
  const fetchImpl = async () => response([model("org/model-a")], '<https://huggingface.co/api/models?cursor=next>; rel="next"');
  const result = await discoverHubModels({ limit: 10, maxPages: 1 }, { fetchImpl });
  assert.equal(result.truncated, true);
  assert.equal(result.truncation_reason, "page_limit");
  assert.match(result.next_page_url, /cursor=next/);
});

test("fails closed on malformed Hub payload", async () => {
  await assert.rejects(fetchHubModelsPage("https://huggingface.co/api/models", { fetchImpl: async () => response({ id: "not-an-array" }) }), /invalid_hub_model_list_payload/);
});
