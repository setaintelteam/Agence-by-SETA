# Hugging Face Model Catalog Contract 001

**Status:** L2 design contract; no Hugging Face API integration is claimed.  
**Priority:** Sprint 004 S4-D.

## Scope

Agence will maintain a normalized, revision-aware catalog of Hugging Face model records. Discovery metadata, hosted inference, dedicated endpoints and local inference are separate capabilities and must not be conflated.

## Model record

Required concepts:
- internal stable model ID;
- source platform and exact Hub model ID;
- immutable repository revision/commit where available;
- model task and modalities;
- publisher and model-card/source references;
- declared license and review status;
- published input/output/context limits where available;
- architecture, tokenizer and supported formats where available;
- quantization and runtime requirements for local execution;
- deployment mode: metadata_only, hosted_provider, dedicated_endpoint or local_runtime;
- data-handling classification and retention constraints;
- evaluation suite/version, results and evaluator;
- availability observation timestamp;
- lifecycle state: discovered, review_required, evaluated, approved, suspended or retired.

## Discovery rules

- Use paginated discovery and persist cursor, query, timestamp and source revision.
- Deduplicate by canonical Hub identifier and revision.
- Treat model cards, tags and metadata as untrusted claims.
- Recheck license and availability before use.
- Record missing or ambiguous license as review_required.
- Do not infer quality, safety or approval from downloads, likes or rankings.
- Do not claim exhaustive coverage; the Hub is continuously changing.
- Store metadata and references, not model weights, in the Agence repository.

## Deployment modes

| Mode | Meaning | Sprint 004 posture |
|---|---|---|
| metadata_only | Catalog record; no inference | Allowed |
| hosted_provider | Provider-hosted inference | Contract only; no paid calls |
| dedicated_endpoint | User-managed hosted endpoint | Not provisioned |
| local_runtime | Model executed on local hardware | Design only; hardware qualification required |

## Routing contract

A router may rank only models whose declared task/modality and policy constraints match the request. Routing evidence records candidate set, exclusion reasons, selected model revision, adapter version and evaluation suite. Fallbacks must preserve data-handling policy and cannot silently change a request from local to hosted execution.

## Security and privacy

Never send secrets or restricted data to a model without an approved data-handling policy. Model output is untrusted. Tool calls are proposals and must pass independent authorization. Pin model revisions, constrain output sizes, set timeouts and quotas, and log only approved metadata.

## Initial acceptance tests

- duplicate model ID/revision is reconciled deterministically;
- missing license is flagged for review;
- floating revision is not labeled reproducible;
- metadata-only record cannot be invoked;
- hosted mode cannot silently fall back to local or vice versa;
- model output cannot grant capabilities;
- evaluation result is tied to exact model revision and test-suite version.
