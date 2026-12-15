# Hugging Face Discovery Implementation 001

**Status:** L3 implementation; automated offline tests are required before release. Live metadata discovery is opt-in at runtime and has not been executed by CI.  
**Parent:** Hugging Face Model Catalog Contract 001  
**Cost posture:** Public metadata GET only. No model weights, inference calls, hosted endpoint provisioning or paid usage.

## 1. Purpose

Provide Agence with a bounded, provider-neutral metadata intake path for public Hugging Face model repositories. The first implementation discovers model records and normalizes them into the existing Model Catalog 1.0.0 record format.

## 2. Official API alignment

The Hub API supports model discovery filters such as search, task/pipeline tag, inference provider, gated status, sort and result limit. Model information can include author, card data, downloads, likes, gated status, inference-provider mapping, library, revision SHA and tags. Model cards are repository README files with structured YAML metadata and explanatory text about intended use, limitations, training details, datasets and evaluation results.

Official references:
- Hub API client and model listing: https://huggingface.co/docs/huggingface_hub/en/package_reference/hf_api
- Model card structure and metadata: https://huggingface.co/docs/hub/model-cards
- Inference provider Hub API and provider availability: https://huggingface.co/docs/inference-providers/hub-api

## 3. Implemented interface

- `src/providers/huggingface/hub-discovery.mjs`
  - `buildHubModelListUrl`: builds an allowlisted query against the fixed public Hub origin.
  - `parseNextPageLink`: accepts only next-page links on the expected Hub API origin and path.
  - `normalizeHubModel`: converts Hub model metadata into a Model Catalog 1.0.0 record.
  - `fetchHubModelsPage`: bounded GET with timeout, redirect rejection and response-shape validation.
  - `discoverHubModels`: bounded page traversal, deduplication by model ID and revision, and explicit truncation metadata.
- `scripts/discover-huggingface-models.mjs`: explicit command-line entry point.
- `schemas/huggingface-discovery-result/1.0.0.schema.json`: result envelope.
- `examples/huggingface-discovery/metadata-only-result-synthetic-1.0.0.json`: synthetic fixture only.
- `tests/providers/huggingface-hub-discovery.test.mjs`: offline adapter tests.
- `src/providers/huggingface/provider-offerings.mjs`: read-only router provider-offering and pricing snapshot.
- `scripts/discover-huggingface-provider-offerings.mjs`: explicit provider snapshot command.
- `schemas/huggingface-provider-offerings/1.0.0.schema.json` and `examples/huggingface-discovery/provider-offerings-synthetic-1.0.0.json`: snapshot contract and synthetic fixture.
- `tests/providers/huggingface-provider-offerings.test.mjs`: offline pricing and provider capability tests.

## 4. Run a real metadata search

From a clean checkout with Node.js 20 or newer:

```sh
node scripts/discover-huggingface-models.mjs --search math --pipeline-tag text-generation --limit 30 --max-pages 2
```

Other examples:

```sh
node scripts/discover-huggingface-models.mjs --pipeline-tag text-generation --no-gated --limit 50
node scripts/discover-huggingface-models.mjs --inference-provider together --limit 25
```

The command performs read-only public metadata requests. A successful run produces JSON on stdout. Exit code 2 means the configured page or record bound stopped discovery before the result set was known to be complete; inspect `truncation_reason` and `next_page_url` before continuing. Network availability, Hub rate limits and metadata changes can affect a live run.

## 5. Trust and licensing rules

- Hub metadata and model cards are untrusted publisher-supplied claims.
- A license identifier is captured as a lead, never treated as legal approval.
- Missing license, floating revision or unknown modality remain visible as unknown/review-required.
- Discovery records are always `metadata_only` and `discovered`; no metadata-only record is callable.
- A pinned repository SHA improves reproducibility but does not certify publisher identity, model safety or training provenance.
- Download counts, likes and trending status are discovery signals, not quality or safety evidence.
- Gated status is recorded; the adapter does not request access, authenticate or bypass gating.
- Pagination links are restricted to the fixed Hugging Face Hub model-list endpoint. Redirects are rejected.
- No tokens, private repositories, user prompts or personal data are required or sent.

## 6. Free and paid inference distinction

Public model metadata discovery is not the same as model inference. A model being listed, having a provider mapping or being marked warm does not establish that inference is free. Hugging Face's OpenAI-compatible router model listing can expose provider-specific status, context, pricing and an `is_free` flag when available. That provider/price observation must be collected separately, timestamped and rechecked before a user request. Temporary promotional pricing must never be represented as a permanent free entitlement.

The provider-offering adapter reads only the documented router model-list endpoint. It records provider status, context and output limits, tool/structured-output support, supported parameters, quantization, probe latency/throughput/uptime and token prices. Prices are normalized to USD per one million tokens. The `is_free` signal is treated as a time-bound promotional observation, not a permanent free tier. Missing prices remain unknown. The router listing covers its chat-completion model/provider surface; it is not a complete price list for every model or every inference task.

Neither adapter calls inference. The commands are explicit operator actions and are not invoked by CI. A later evaluation job must separately record actual provider usage, token counts, latency and costs.

## 7. Model-card and skill-candidate intake

A model card may be fetched only from a fixed Hugging Face URL using an immutable commit-like revision. The response is size-bounded, hashed and returned as `untrusted_quarantined` Markdown. It is not parsed as executable instructions or automatically fed into training.

Skill extraction is a separate review process. `schemas/model-skill-candidate/1.0.0.schema.json` captures observable behaviors, acceptance criteria, source revision, model-card hash, evidence status, license review, human review and reuse policy. Publisher claims remain quarantined and evaluation-only. Training reuse requires compatible license review, explicit training-data rights approval, independent verification and human approval.

## 8. Validation

- `npm run validate:model-skill-catalog`
- `npm run validate:huggingface-discovery`
- `npm run validate:huggingface-provider-offerings`
- `npm run validate:all` includes both and the registry/authorization GitHub Actions workflow runs both validators.

The tests use injected fake HTTP responses; they do not claim live Hugging Face connectivity or evaluate model quality. Skill-candidate validation tests enforce quarantine and reuse gates; they do not automatically discover skills from model cards.
