const ROUTER_ORIGIN = "https://router.huggingface.co";
const ROUTER_MODELS_PATH = "/v1/models";

function boundedInteger(value, name, minimum, maximum) {
  if (!Number.isInteger(value) || value < minimum || value > maximum) throw new RangeError("invalid_" + name);
  return value;
}

function optionalNumber(value) {
  return Number.isFinite(value) && value >= 0 ? value : null;
}

export function normalizeProviderOffering(model, provider, observedAt = new Date().toISOString()) {
  if (!model || typeof model.id !== "string" || !model.id.trim()
    || !provider || typeof provider.provider !== "string" || !provider.provider.trim()) {
    throw new TypeError("invalid_provider_offering");
  }
  const free = typeof provider.is_free === "boolean" ? provider.is_free : null;
  const costClass = free === true ? "promotional_free" : free === false ? "metered" : "unknown";
  const pricing = provider.pricing && typeof provider.pricing === "object" && !Array.isArray(provider.pricing)
    ? {
        input_usd_per_million_tokens: optionalNumber(provider.pricing.input),
        output_usd_per_million_tokens: optionalNumber(provider.pricing.output),
        cached_input_read_usd_per_million_tokens: optionalNumber(provider.pricing.input_cache_read),
        cached_input_write_usd_per_million_tokens: optionalNumber(provider.pricing.input_cache_write)
      }
    : null;
  const architecture = model.architecture && typeof model.architecture === "object" ? model.architecture : {};
  const reasoning = model.reasoning && typeof model.reasoning === "object" ? model.reasoning : null;
  return {
    model_id: model.id,
    provider_id: provider.provider,
    provider_name: typeof provider.provider_name === "string" ? provider.provider_name : provider.provider,
    status: typeof provider.status === "string" ? provider.status : "unknown",
    current_is_free: free,
    cost_class: costClass,
    pricing,
    context_length: optionalNumber(provider.context_length),
    max_completion_tokens: optionalNumber(provider.max_completion_tokens),
    supports_tools: typeof provider.supports_tools === "boolean" ? provider.supports_tools : null,
    supports_structured_output: typeof provider.supports_structured_output === "boolean" ? provider.supports_structured_output : null,
    supported_parameters: Array.isArray(provider.supported_parameters) ? provider.supported_parameters.filter((item) => typeof item === "string").slice(0, 100) : [],
    quantization: typeof provider.quantization === "string" ? provider.quantization : null,
    first_token_latency_ms: optionalNumber(provider.first_token_latency_ms),
    throughput_tokens_per_second: optionalNumber(provider.throughput),
    uptime_last_day_percent: Number.isFinite(provider.uptime_last_day_percent) && provider.uptime_last_day_percent >= 0 && provider.uptime_last_day_percent <= 100 ? provider.uptime_last_day_percent : null,
    input_modalities: Array.isArray(architecture.input_modalities) ? architecture.input_modalities.filter((item) => typeof item === "string") : [],
    output_modalities: Array.isArray(architecture.output_modalities) ? architecture.output_modalities.filter((item) => typeof item === "string") : [],
    reasoning: reasoning ? {
      mandatory: typeof reasoning.mandatory === "boolean" ? reasoning.mandatory : null,
      default_enabled: typeof reasoning.default_enabled === "boolean" ? reasoning.default_enabled : null,
      supported_efforts: Array.isArray(reasoning.supported_efforts) ? reasoning.supported_efforts.filter((item) => typeof item === "string") : [],
      default_effort: typeof reasoning.default_effort === "string" ? reasoning.default_effort : null
    } : null,
    observed_at: observedAt
  };
}

export async function fetchProviderOfferings({ fetchImpl = fetch, timeoutMs = 10000, maxBytes = 5000000 } = {}) {
  boundedInteger(timeoutMs, "timeout_ms", 100, 60000);
  boundedInteger(maxBytes, "max_bytes", 1024, 20000000);
  const url = new URL(ROUTER_MODELS_PATH, ROUTER_ORIGIN);
  const response = await fetchImpl(url, {
    method: "GET",
    headers: { accept: "application/json", "user-agent": "Agence-SETA-provider-catalog/1.0" },
    redirect: "error",
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!response || !response.ok) {
    const status = response?.status ?? 0;
    const error = new Error("huggingface_router_http_" + status);
    error.status = status;
    throw error;
  }
  const body = await response.text();
  if (Buffer.byteLength(body, "utf8") > maxBytes) throw new RangeError("provider_catalog_response_too_large");
  const payload = JSON.parse(body);
  if (!payload || !Array.isArray(payload.data)) throw new TypeError("invalid_provider_catalog_payload");
  const observedAt = new Date().toISOString();
  const offers = [];
  for (const model of payload.data) {
    if (!model || !Array.isArray(model.providers)) continue;
    for (const provider of model.providers) offers.push(normalizeProviderOffering(model, provider, observedAt));
  }
  return Object.freeze({
    snapshot_version: "1.0.0",
    source: "huggingface_inference_router",
    pricing_unit: "USD per 1 million tokens",
    observed_at: observedAt,
    model_count: new Set(offers.map((offer) => offer.model_id)).size,
    offer_count: offers.length,
    offers
  });
}
