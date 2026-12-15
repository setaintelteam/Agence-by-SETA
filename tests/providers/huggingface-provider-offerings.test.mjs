import test from "node:test";
import assert from "node:assert/strict";
import { fetchProviderOfferings, normalizeProviderOffering } from "../../src/providers/huggingface/provider-offerings.mjs";

const model = {
  id: "example-org/example-model",
  architecture: { input_modalities: ["text"], output_modalities: ["text"] },
  reasoning: { mandatory: false, default_enabled: true, supported_efforts: ["low", "high"], default_effort: "high" }
};
const provider = {
  provider: "example-provider", provider_name: "Example Provider", status: "live",
  context_length: 32000, max_completion_tokens: 4000,
  pricing: { input: 0.2, output: 0.8, input_cache_read: 0.02 },
  is_free: false, supports_tools: true, supports_structured_output: true,
  supported_parameters: ["tools", "temperature"], quantization: "fp8",
  first_token_latency_ms: 300, throughput: 60, uptime_last_day_percent: 99.9
};
const response = (body, ok = true, status = 200) => ({
  ok, status, text: async () => JSON.stringify(body)
});

test("normalizes provider pricing in documented USD-per-million-token units", () => {
  const offer = normalizeProviderOffering(model, provider, "2026-12-14T20:00:00.000Z");
  assert.equal(offer.cost_class, "metered");
  assert.equal(offer.pricing.input_usd_per_million_tokens, 0.2);
  assert.equal(offer.pricing.output_usd_per_million_tokens, 0.8);
  assert.equal(offer.supports_tools, true);
  assert.equal(offer.context_length, 32000);
});

test("labels free flag as a current promotional observation, not a permanent entitlement", () => {
  const offer = normalizeProviderOffering(model, { ...provider, is_free: true, pricing: { input: 0, output: 0 } });
  assert.equal(offer.cost_class, "promotional_free");
  assert.equal(offer.current_is_free, true);
  assert.equal(offer.pricing.input_usd_per_million_tokens, 0);
});

test("keeps missing cost data unknown", () => {
  const offer = normalizeProviderOffering(model, { provider: "unknown-provider" });
  assert.equal(offer.cost_class, "unknown");
  assert.equal(offer.current_is_free, null);
  assert.equal(offer.pricing, null);
});

test("rejects malformed model or provider identifiers", () => {
  assert.throws(() => normalizeProviderOffering({}, provider), /invalid_provider_offering/);
  assert.throws(() => normalizeProviderOffering(model, {}), /invalid_provider_offering/);
});

test("fetches only the fixed router endpoint and normalizes offers", async () => {
  let requested;
  const fetchImpl = async (url, options) => {
    requested = { url: String(url), options };
    return response({ data: [{ ...model, providers: [provider] }] });
  };
  const result = await fetchProviderOfferings({ fetchImpl });
  assert.equal(requested.url, "https://router.huggingface.co/v1/models");
  assert.equal(requested.options.method, "GET");
  assert.equal(requested.options.redirect, "error");
  assert.equal(result.model_count, 1);
  assert.equal(result.offer_count, 1);
  assert.equal(result.offers[0].provider_id, "example-provider");
});

test("rejects provider catalog HTTP errors, oversized responses and invalid payloads", async () => {
  await assert.rejects(fetchProviderOfferings({ fetchImpl: async () => response({}, false, 429) }), /huggingface_router_http_429/);
  await assert.rejects(fetchProviderOfferings({ fetchImpl: async () => ({ ok: true, status: 200, text: async () => "x".repeat(1025) }), maxBytes: 1024 }), /provider_catalog_response_too_large/);
  await assert.rejects(fetchProviderOfferings({ fetchImpl: async () => response({ models: [] }) }), /invalid_provider_catalog_payload/);
});
