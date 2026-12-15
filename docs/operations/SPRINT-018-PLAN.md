# Sprint 018 Plan — SAIP-001 Arithmetic Intelligence Foundation

**Date:** 2026-12-14  
**Branch:** `sprint/018-saip-001-foundation`  
**Status:** In progress  
**Cost posture:** $0 new spending; documentation and offline validation first.

## Objective

Establish the first coherent architecture layer for learning from permitted external LLMs, improving arithmetic-centered reasoning, organizing a broad human-skills registry and allocating advanced capabilities fairly.

## Repository baseline inspected

- Default branch: `main`; repository writable.
- Existing model catalog schema, Hugging Face metadata fixture and validator.
- Existing provider adapter and free/on-device model integration specifications.
- Existing skill registry schema and trust lifecycle.
- Existing arithmetic verification, exact rational arithmetic, computation replay and proof-record work.
- Existing threat model, identity/authorization architecture and documentation completion checklist.
- Existing open draft PRs include model/skill registry and arithmetic/proof work; this sprint avoids duplicating those implementation streams.

## Work blocks

### S18-A — Program architecture
- [x] Define SAIP-001 mission, boundaries, system context and maturity claims.
- [x] Map existing model, provider, skill, arithmetic and governance foundations.
- [x] Define model family as roles, not falsely claimed trained weights.

### S18-B — Evaluation and arithmetic benchmarks
- [x] Define benchmark lanes and arithmetic-specific suite.
- [x] Define base/model+tools/model+verifier comparison tracks.
- [x] Define leakage, provenance and reproducibility requirements.

### S18-C — Mission access policy
- [x] Define progressive capability bands.
- [x] Preserve essential public and safety-critical information.
- [x] Define transparent mission review, appeals and separation from safety authorization.
- [x] Defer any credits with monetary value or accounting implications.

### S18-D — Repository integration
- [x] Link new documents from documentation index.
- [x] Add acceptance items to the master checklist.
- [x] Confirm all five new documents exist in the branch tree.
- [ ] Validate links, consistency and exact branch commit through review/CI.
- [ ] Request hosted CI; do not claim pass until observed.

## Non-goals

- No downloading or executing model weights.
- No API credentials, paid inference or hosted endpoints.
- No consumer-chat scraping or unofficial API automation.
- No model training or claims of autonomous self-improvement.
- No live entitlement, billing, credit or mission-grant service.
- No physical GPU/vGPU provisioning.

## Acceptance

The architecture documents are committed on an isolated branch, linked from the index and checklist, consistent with existing contracts, and pass repository CI before the sprint is called validated. Draft pull requests are not merged by this sprint.
