import { createHash } from "node:crypto";

const HUB_ORIGIN = "https://huggingface.co";
const MODEL_ID_PATTERN = /^[^/]+\/[^/]+$/;
const REVISION_PATTERN = /^[a-fA-F0-9]{7,64}$/;

export async function fetchModelCardArtifact({
  modelId, revision, fetchImpl = fetch, timeoutMs = 10000,
  maxBytes = 262144, observedAt = new Date().toISOString()
} = {}) {
  if (typeof modelId !== "string" || !MODEL_ID_PATTERN.test(modelId)) throw new TypeError("invalid_model_id");
  if (typeof revision !== "string" || !REVISION_PATTERN.test(revision)) throw new TypeError("immutable_revision_required");
  if (!Number.isInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 60000) throw new RangeError("invalid_timeout_ms");
  if (!Number.isInteger(maxBytes) || maxBytes < 1024 || maxBytes > 262144) throw new RangeError("invalid_max_bytes");

  const [namespace, name] = modelId.split("/");
  const url = new URL(`/${encodeURIComponent(namespace)}/${encodeURIComponent(name)}/raw/${revision}/README.md`, HUB_ORIGIN);
  const response = await fetchImpl(url, {
    method: "GET",
    headers: { accept: "text/markdown,text/plain;q=0.9,*/*;q=0.1", "user-agent": "Agence-SETA-model-card-intake/1.0" },
    redirect: "error",
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!response || !response.ok) {
    const status = response?.status ?? 0;
    const error = new Error("huggingface_model_card_http_" + status);
    error.status = status;
    throw error;
  }
  const content = await response.text();
  const contentBytes = Buffer.byteLength(content, "utf8");
  if (contentBytes > maxBytes) throw new RangeError("model_card_exceeds_size_limit");
  const contentSha256 = createHash("sha256").update(content, "utf8").digest("hex");
  return Object.freeze({
    artifact_version: "1.0.0",
    artifact_kind: "model_card_markdown",
    source_model_id: modelId,
    source_revision: revision,
    source_url: url.toString(),
    content_type: response.headers?.get?.("content-type") ?? null,
    content_bytes: contentBytes,
    content_sha256: contentSha256,
    observed_at: observedAt,
    trust_state: "untrusted_quarantined",
    content
  });
}
