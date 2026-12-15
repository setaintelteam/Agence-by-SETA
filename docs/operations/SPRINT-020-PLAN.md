# Sprint 020 Plan — Hugging Face Model Discovery and Evaluation Intake

**Date:** 2026-12-14  
**Branch:** `sprint/020-huggingface-model-discovery`  
**Base:** `sprint/019-saip-001-benchmark-runner`  
**Cost posture:** $0 new spending; metadata-only discovery and offline tests.

## Objective

Turn the existing Hugging Face model catalog design into an executable, bounded metadata discovery path. Establish a reproducible intake foundation for later model benchmarking and skill extraction without downloading weights or calling paid inference.

## Existing work reused

- Sprint 004 Hugging Face Model Catalog Contract 001 and Model Catalog 1.0.0 schema.
- Sprint 019 SAIP-001 benchmark runner and mission access evaluator.
- Existing provider adapter contract and provider conformance research.
- Existing model/skill catalog validator and repository CI.

## Work blocks

### S20-A — Official API mapping
- [x] Map public Hub model discovery filters and expanded metadata fields.
- [x] Distinguish public metadata from inference-provider availability and pricing.
- [x] Record model-card and license provenance requirements.

### S20-B — Read-only discovery adapter
- [x] Build fixed-origin allowlisted Hub query builder.
- [x] Add bounded page traversal and continuation metadata.
- [x] Normalize Hub records into Model Catalog 1.0.0.
- [x] Preserve unknown license/revision/modality status rather than guessing.
- [x] Reject external pagination links and HTTP redirects.
- [x] Add explicit metadata-only CLI command.

### S20-C — Validation and CI
- [x] Add discovery result schema and synthetic fixture.
- [x] Add offline tests for query validation, normalization, pagination, deduplication and HTTP failures.
- [x] Include normalized metadata in model catalog schema validation.
- [x] Add package scripts and hosted workflow steps.
- [x] Obtain passing hosted CI evidence for arithmetic candidate import, model-card intake, skill candidate gates, provider snapshots and repository Node tests.

### S20-D — Model learning/evaluation intake
- [x] Add revision-pinned, bounded model-card artifact intake with SHA-256 provenance hash and quarantine status.
- [x] Add skill-candidate schema separating publisher claims, reproduced observations and independently verified behavior.
- [x] Add dataset/license compatibility review and contamination controls — `schemas/training-data-eligibility/`, `src/training/data-eligibility.mjs`, and `docs/governance/TRAINING-DATA-RIGHTS-AND-CONTAMINATION-001.md`.
- [x] Add provider offering/pricing observation schema for current free-promotion vs metered inference.
- [x] Add versioned candidate-response submission schema, synthetic fixture, semantic timestamp validation and evaluation CLI.
- [ ] Run a real, bounded public metadata discovery and archive the dated result.
- [x] Research and document a diverse initial Hugging Face mathematics/reasoning candidate shortlist with licensing and compute caveats.

## Non-goals

- No model weights downloaded.
- No hosted inference calls or paid usage.
- No training, fine-tuning or distillation.
- No claim that catalog metadata proves model quality, safety, licensing compatibility or model-card accuracy.
- No production model routing or vGPU execution.

## Acceptance

A clean checkout must validate the model catalog, Hugging Face discovery schema and offline adapter tests. A live metadata discovery is a separate opt-in operator action; CI must remain fully offline.


## TRINE/TRIKA K3 conformance slice

- [x] Specify balanced-trit to Strong Kleene K3 value mapping and operators.
- [x] Add executable K3 reference kernel and 30-case benchmark suite.
- [x] Integrate K3 suite with the SAIP-001 candidate benchmark runner and CI validator.
- [ ] Extend the curriculum with TAM words, overflow, fixed-point money and TRIKA static safety rules.
