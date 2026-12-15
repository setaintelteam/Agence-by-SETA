# Sprint 020 Execution Log — Hugging Face Model Discovery

**Date:** 2026-12-14  
**Branch:** `sprint/020-huggingface-model-discovery`  
**Status:** Model discovery, provider offerings, pinned card intake, skill candidate gates and candidate response evaluation intake implemented; hosted CI passed on the current code head.

## Implemented

- `src/providers/huggingface/hub-discovery.mjs`
- `scripts/discover-huggingface-models.mjs`
- `schemas/huggingface-discovery-result/1.0.0.schema.json`
- `examples/huggingface-discovery/metadata-only-result-synthetic-1.0.0.json`
- `tests/providers/huggingface-hub-discovery.test.mjs`
- `scripts/validate-huggingface-discovery.mjs`
- `src/providers/huggingface/provider-offerings.mjs`
- `tests/providers/huggingface-provider-offerings.test.mjs`
- `schemas/huggingface-provider-offerings/1.0.0.schema.json`
- `examples/huggingface-discovery/provider-offerings-synthetic-1.0.0.json`
- `scripts/validate-huggingface-provider-offerings.mjs`
- `scripts/discover-huggingface-provider-offerings.mjs`
- Model Catalog 1.0.0 extended with normalized Hub metadata.
- Added validation and explicit opt-in live CLI commands for Hub metadata, provider offerings and pinned model-card intake.
- Added candidate-response import and evaluation commands; all new validators are included in `validate:all` and GitHub Actions.

## Technical boundaries

- The adapter uses fixed-origin, read-only public metadata GET requests and never calls inference.
- Pagination is bounded; records are deduplicated by source model ID and immutable revision when present.
- Missing revisions and licenses remain unknown/review-required.
- Metadata-only records cannot be promoted to approved by discovery.
- Offline tests inject fake fetch responses; no live Hub request or live model-card fetch has yet been executed from this branch.
- Model-card content is pinned, hashed and quarantined as untrusted text; no automatic prompt ingestion or training occurs.
- Skill candidate records are schema-gated; publisher claims remain quarantined until independent verification, compatible license review and human approval.

## Model-card and skill-candidate intake

- Added revision-pinned, size-bounded model-card intake with SHA-256 content hash and explicit `untrusted_quarantined` state.
- Added a synthetic model-card artifact fixture and validator that checks byte count and hash consistency.
- Added model skill candidate schema with observable behaviors, acceptance criteria, model-card hash provenance, evidence status, license review, human review and training-rights gates.
- Publisher-reported skill claims remain quarantined and evaluation-only. Training reuse requires independent verification, compatible license review, human approval and explicit training-data rights approval.
- This is an intake and governance foundation; no model card was fetched live and no skill has been extracted from a real model in this session.

## Candidate response import

- Added `schemas/arithmetic-benchmark-candidate/1.0.0.schema.json` and a clearly synthetic submission fixture.
- Added semantic run-window validation, pinned revision syntax and a candidate evaluation CLI.
- Added `npm run validate:arithmetic-candidate` and `npm run evaluate:arithmetic-candidate`.
- Candidate records distinguish the base-model, arithmetic-tools and independent-verifier tracks and capture deployment, prompt, decoding, usage and cost metadata.
- The fixture is not a real model evaluation; no model has been run by Agence yet.

## Candidate model research

- Added `docs/research/SAIP-001-HUGGINGFACE-CANDIDATE-MODELS-2026-12-14.md` with a five-model research shortlist: Qwen2.5-Math-1.5B, Qwen3-4B-Thinking-2507, Qwen3-30B-A3B-Thinking-2507, FirstPrinciplesLabs/quark and DeepSeek-Math-V2.
- The shortlist distinguishes publisher-reported claims from SETA measurements, notes license review and compute/access constraints, and proposes the first evaluation matrix.

## Validation

- [x] GitHub Actions passed arithmetic benchmark and candidate submission validation, mission access, model/skill catalog, Hub metadata discovery, provider offering schema, model-card artifact intake, model-skill candidate gates and repository Node tests.
- Registry/authorization and full validation run: https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49451248417
- Repository Node test run: https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49451248514
- [ ] Live public metadata discovery and provider snapshot archived with timestamp and request parameters; CLI exists but has not been executed live from this session.
- [ ] Live model-card intake, provider price observation and model inference remain carry-forward tasks.

## Carry-forward

1. Archive a real, dated metadata and provider-offering snapshot; the CLI exists but has not yet been run live.
2. Run live revision-pinned model-card intake and review the captured card.
3. Independently reproduce skill candidates and approve only rights-cleared, evidence-backed capabilities.
4. Run real pinned candidate models and import their outputs into SAIP-001.
5. TRINE/TRIKA arithmetic curriculum and tool-use capability evaluation.

## Training-data rights and contamination controls

- Added `schemas/training-data-eligibility/1.0.0.schema.json` for source provenance, purpose-specific rights, consent, privacy, contamination and human review.
- Added deterministic evaluator in `src/training/data-eligibility.mjs`; unknown evidence routes to review, prohibited rights/confirmed contamination/sensitive data deny.
- Added synthetic-only fixture, validator and positive/negative tests.
- Added `npm run validate:training-data-eligibility` to `validate:all` and the registry/authorization workflow.
- No real dataset was approved or used; the fixture is synthetic and the evaluator is not legal advice or production DLP.

## TRINE/TRIKA Strong Kleene K3 conformance

- Added src/arithmetic/kleene-k3.mjs with NOT, AND, OR and material implication using Strong Kleene semantics.
- Added 30 deterministic K3 cases in examples/arithmetic-benchmarks/trine-kleene-k3-1.0.0.json.
- Extended the benchmark schema, reference runner, candidate scoring tests and schema validator.
- Added specs/trine/TRINE-TRIKA-KLEENE-K3-CONFORMANCE-001.md and linked the TRINE/TRIKA baselines.
- This is an executable operator kernel, not a compiler, full language runtime, TAM runtime or TRIKA security implementation.
