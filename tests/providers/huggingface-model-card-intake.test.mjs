import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { fetchModelCardArtifact } from "../../src/providers/huggingface/model-card-intake.mjs";

const response = (content, ok = true, status = 200) => ({
  ok, status, headers: { get: () => "text/markdown; charset=utf-8" },
  text: async () => content
});

test("fetches a revision-pinned public model card and hashes exact content", async () => {
  const markdown = "---\nlicense: apache-2.0\n---\n# Example card";
  let request;
  const artifact = await fetchModelCardArtifact({
    modelId: "example-org/example-model",
    revision: "0123456789abcdef0123456789abcdef01234567",
    observedAt: "2026-12-14T20:00:00.000Z",
    fetchImpl: async (url, options) => {
      request = { url: String(url), options };
      return response(markdown);
    }
  });
  assert.equal(request.url, "https://huggingface.co/example-org/example-model/raw/0123456789abcdef0123456789abcdef01234567/README.md");
  assert.equal(request.options.method, "GET");
  assert.equal(request.options.redirect, "error");
  assert.equal(artifact.content_sha256, createHash("sha256").update(markdown).digest("hex"));
  assert.equal(artifact.trust_state, "untrusted_quarantined");
  assert.equal(artifact.content, markdown);
});

test("requires a commit-like revision and a well-formed model identifier", async () => {
  await assert.rejects(fetchModelCardArtifact({ modelId: "example-model", revision: "0123456789abcdef", fetchImpl: async () => response("") }), /invalid_model_id/);
  await assert.rejects(fetchModelCardArtifact({ modelId: "org/model", revision: "main", fetchImpl: async () => response("") }), /immutable_revision_required/);
});

test("enforces content size bounds and provider HTTP errors", async () => {
  await assert.rejects(fetchModelCardArtifact({
    modelId: "org/model", revision: "0123456789abcdef",
    maxBytes: 1024, fetchImpl: async () => response("x".repeat(1025))
  }), /model_card_exceeds_size_limit/);
  await assert.rejects(fetchModelCardArtifact({
    modelId: "org/model", revision: "0123456789abcdef",
    fetchImpl: async () => response("", false, 404)
  }), /huggingface_model_card_http_404/);
});
