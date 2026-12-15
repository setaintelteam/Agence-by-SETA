const HUB_ORIGIN = "https://huggingface.co";
const MODEL_LIST_PATH = "/api/models";
const ALLOWED_SORTS = new Set(["downloads", "likes", "lastModified", "createdAt", "trendingScore"]);

function boundedInteger(value, name, minimum, maximum) {
  if (!Number.isInteger(value) || value < minimum || value > maximum) throw new RangeError(`invalid_${name}`);
  return value;
}

export function buildHubModelListUrl(options = {}) {
  const {
    search, pipelineTag, inferenceProvider, gated,
    limit = 30, sort = "downloads", direction = -1
  } = options;
  boundedInteger(limit, "limit", 1, 100);
  if (!ALLOWED_SORTS.has(sort)) throw new TypeError("unsupported_sort");
  if (direction !== 1 && direction !== -1) throw new TypeError("invalid_direction");
  for (const [name, value] of Object.entries({ search, pipelineTag, inferenceProvider })) {
    if (value !== undefined && (typeof value !== "string" || value.trim().length === 0 || value.length > 200)) {
      throw new TypeError(`invalid_${name}`);
    }
  }
  if (gated !== undefined && typeof gated !== "boolean") throw new TypeError("invalid_gated");
  const url = new URL(MODEL_LIST_PATH, HUB_ORIGIN);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("sort", sort);
  url.searchParams.set("direction", String(direction));
  if (search) url.searchParams.set("search", search.trim());
  if (pipelineTag) url.searchParams.set("pipeline_tag", pipelineTag.trim());
  if (inferenceProvider) url.searchParams.set("inference_provider", inferenceProvider.trim());
  if (gated !== undefined) url.searchParams.set("gated", String(gated));
  url.searchParams.set("expand[]", "author");
  url.searchParams.append("expand[]", "cardData");
  url.searchParams.append("expand[]", "downloads");
  url.searchParams.append("expand[]", "likes");
  url.searchParams.append("expand[]", "pipeline_tag");
  url.searchParams.append("expand[]", "inferenceProviderMapping");
  url.searchParams.append("expand[]", "library_name");
  url.searchParams.append("expand[]", "sha");
  url.searchParams.append("expand[]", "tags");
  return url;
}

export function parseNextPageLink(linkHeader, currentUrl) {
  if (!linkHeader) return null;
  const match = [...linkHeader.matchAll(/<([^>]+)>\s*;\s*rel="?next"?/gi)][0];
  if (!match) return null;
  const next = new URL(match[1], currentUrl);
  const current = new URL(currentUrl);
  if (next.origin !== HUB_ORIGIN || next.pathname !== MODEL_LIST_PATH || next.username || next.password) {
    throw new TypeError("untrusted_pagination_link");
  }
  if (current.origin !== HUB_ORIGIN || current.pathname !== MODEL_LIST_PATH) {
    throw new TypeError("invalid_current_page_url");
  }
  return next.toString();
}

function inferModalities(raw) {
  const task = typeof raw.pipeline_tag === "string" ? raw.pipeline_tag.toLowerCase() : "";
  const tags = Array.isArray(raw.tags) ? raw.tags.filter((tag) => typeof tag === "string").map((tag) => tag.toLowerCase()) : [];
  const haystack = [task, ...tags].join(" ");
  const modalities = [];
  if (/image|vision|visual|ocr/.test(haystack)) modalities.push("image");
  if (/audio|speech|voice|asr|text-to-speech/.test(haystack)) modalities.push("audio");
  if (/video/.test(haystack)) modalities.push("video");
  if (/code|programming/.test(haystack)) modalities.push("code");
  if (/embedding/.test(haystack)) modalities.push("embedding");
  if (/table|tabular/.test(haystack)) modalities.push("tabular");
  if (/text|language|chat|generation|translation|summarization/.test(haystack)) modalities.push("text");
  if (modalities.length === 0) return { values: ["text"], confidence: "unknown" };
  const unique = [...new Set(modalities)];
  if (unique.length > 1 && unique.includes("text") && (unique.includes("image") || unique.includes("audio") || unique.includes("video"))) {
    return { values: ["multimodal", ...unique], confidence: "inferred" };
  }
  return { values: unique, confidence: "inferred" };
}

function readLicense(raw) {
  const cardLicense = raw.cardData && typeof raw.cardData.license === "string" ? raw.cardData.license : null;
  const tagLicense = Array.isArray(raw.tags) ? raw.tags.find((tag) => typeof tag === "string" && tag.startsWith("license:"))?.slice(8) : null;
  const identifier = cardLicense ?? tagLicense ?? null;
  return { identifier, review_status: identifier ? "review_required" : "unknown" };
}

export function normalizeHubModel(raw, observedAt = new Date().toISOString()) {
  if (!raw || typeof raw.id !== "string" || !/^[^/]+\/[^/]+$/.test(raw.id)) throw new TypeError("invalid_hub_model_record");
  const modality = inferModalities(raw);
  const pipeline = typeof raw.pipeline_tag === "string" && raw.pipeline_tag.trim() ? raw.pipeline_tag.trim().toLowerCase() : "unknown";
  const tags = Array.isArray(raw.tags) ? raw.tags.filter((tag) => typeof tag === "string").slice(0, 200) : [];
  const safeId = raw.id.toLowerCase().replace(/[^a-z0-9._/-]/g, "-");
  const mapping = raw.inferenceProviderMapping && typeof raw.inferenceProviderMapping === "object" && !Array.isArray(raw.inferenceProviderMapping)
    ? raw.inferenceProviderMapping : {};
  return {
    record_version: "1.0.0",
    model_id: `huggingface/${safeId}`,
    source: {
      platform: "huggingface",
      source_model_id: raw.id,
      source_url: `https://huggingface.co/${encodeURIComponent(raw.id).replaceAll("%2F", "/")}`
    },
    revision: typeof raw.sha === "string" && raw.sha.trim() ? raw.sha : null,
    tasks: [pipeline],
    modalities: modality.values,
    license: readLicense(raw),
    deployment_mode: "metadata_only",
    lifecycle_state: "discovered",
    evaluation: null,
    observed_at: observedAt,
    metadata: {
      author: typeof raw.author === "string" ? raw.author : null,
      pipeline_tag: typeof raw.pipeline_tag === "string" ? raw.pipeline_tag : null,
      downloads: Number.isFinite(raw.downloads) ? raw.downloads : null,
      likes: Number.isFinite(raw.likes) ? raw.likes : null,
      gated: typeof raw.gated === "boolean" ? raw.gated : null,
      library_name: typeof raw.library_name === "string" ? raw.library_name : null,
      tags,
      modality_confidence: modality.confidence,
      inference_provider_mapping: mapping,
      last_modified: typeof raw.lastModified === "string" ? raw.lastModified : null
    }
  };
}

export async function fetchHubModelsPage(url, { fetchImpl = fetch, timeoutMs = 10000 } = {}) {
  const parsed = new URL(url);
  if (parsed.origin !== HUB_ORIGIN || parsed.pathname !== MODEL_LIST_PATH || parsed.username || parsed.password) {
    throw new TypeError("untrusted_hub_url");
  }
  boundedInteger(timeoutMs, "timeout_ms", 100, 60000);
  const response = await fetchImpl(parsed, {
    method: "GET",
    headers: { accept: "application/json", "user-agent": "Agence-SETA-model-catalog/1.0" },
    redirect: "error",
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!response || !response.ok) {
    const status = response?.status ?? 0;
    const error = new Error(`huggingface_hub_http_${status}`);
    error.status = status;
    throw error;
  }
  const data = await response.json();
  if (!Array.isArray(data)) throw new TypeError("invalid_hub_model_list_payload");
  const next = parseNextPageLink(response.headers?.get?.("link"), parsed);
  return { data, next };
}

export async function discoverHubModels(options = {}, dependencies = {}) {
  const {
    maxPages = 2, limit = 30, observedAt = new Date().toISOString()
  } = options;
  boundedInteger(maxPages, "max_pages", 1, 5);
  boundedInteger(limit, "limit", 1, 100);
  const firstUrl = buildHubModelListUrl({ ...options, limit });
  const records = [];
  const seen = new Set();
  let url = firstUrl;
  let nextPageUrl = null;
  let pagesFetched = 0;
  let truncationReason = null;
  while (url && pagesFetched < maxPages && records.length < limit) {
    const page = await fetchHubModelsPage(url, dependencies);
    pagesFetched += 1;
    let hitRecordLimit = false;
    for (const raw of page.data) {
      const record = normalizeHubModel(raw, observedAt);
      const key = record.source.source_model_id + "@" + (record.revision ?? "unresolved");
      if (!seen.has(key)) {
        seen.add(key);
        records.push(record);
        if (records.length >= limit) {
          hitRecordLimit = true;
          break;
        }
      }
    }
    nextPageUrl = page.next;
    if (hitRecordLimit) {
      truncationReason = "record_limit";
      break;
    }
    url = page.next;
  }
  if (!truncationReason && url && pagesFetched >= maxPages) truncationReason = "page_limit";
  return Object.freeze({
    discovery_version: "1.0.0",
    source: "huggingface_hub",
    deployment_mode: "metadata_only",
    observed_at: observedAt,
    pages_fetched: pagesFetched,
    model_count: records.length,
    truncated: truncationReason !== null,
    truncation_reason: truncationReason,
    next_page_url: nextPageUrl ? String(nextPageUrl) : null,
    records
  });
}
