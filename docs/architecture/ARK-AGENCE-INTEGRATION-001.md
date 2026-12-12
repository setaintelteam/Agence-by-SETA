# ARK-AGENCE-INTEGRATION-001 — Agence Knowledge Archive Integration

**Revision:** 0.1  
**Status:** Architecture proposal  
**Repository:** Agence by SETA

## 1. Purpose

Define how Agence can index, retrieve, validate, and update the SETA ARK book and knowledge collections without treating documents as executable instructions or confusing generated content with verified knowledge.

## 2. Integration model

- Git is the canonical source for authored books, specifications, schemas, and change history.
- Agence indexes approved documents and exposes retrieval through typed, permission-checked interfaces.
- ARK portable media are export targets and recovery sources, not a competing canonical database.
- External biological institutions remain systems of record for physical accessions and viability.
- Search indexes and embeddings are rebuildable derived data; they are never the only copy.

## 3. Document lifecycle

1. Intake: assign stable ID, source, rights, and sensitivity.
2. Parse: extract text and metadata without discarding original bytes.
3. Validate: check schema, required metadata, links, and checksums.
4. Review: apply subject-matter, legal, safety, and privacy review as applicable.
5. Publish: tag a versioned release and generate a manifest.
6. Index: create searchable text and optional embeddings from the approved release.
7. Retrieve: return citations, version, source location, and evidence classification.
8. Update: create a new revision; preserve prior versions and audit events.

## 4. Required retrieval response

Each answer assembled from ARK content should preserve:
- Document ID and title.
- Version and release identifier.
- Exact source path and relevant section / page.
- Source timestamp and checksum where available.
- Evidence class and review status.
- Access decision and redaction status.
- Clear distinction between quoted source material, model summary, and inference.

## 5. Arithmetic and calculator execution

Arithmetic entries are data until explicitly approved as executable formulas. A calculator package must define units, input ranges, rounding, precision, error behavior, provenance, and test vectors. Untrusted documents must never be able to invoke tools, alter permissions, or execute code merely because they contain imperative text.

## 6. LLM and skills catalogue

Agence may connect multiple model providers and skill packages through versioned adapters. Each provider or skill record should include identity, version, licensing, data handling, capabilities, limitations, cost policy, and evaluation evidence. “All models” or “all skills known to existence” is not a verifiable scope; use a maintained, reviewable registry and add providers only after security and license review.

## 7. Security invariants

- Least privilege and explicit user authorization for side effects.
- Treat retrieved documents, model output, and tool results as untrusted input.
- Separate content ingestion from tool execution.
- Validate structured outputs against schemas.
- Use sandboxed execution for code and deterministic limits for calculators.
- Log provenance and decisions without logging secrets.
- Support revocation, deletion workflows, and index rebuilds.
- No claim of “unhackable”; measure and reduce risk through threat modeling, testing, and recovery.

## 8. Proposed interfaces

- `ark.catalog.list`
- `ark.document.get`
- `ark.document.search`
- `ark.document.verify`
- `ark.release.export`
- `ark.accession.lookup` (metadata only; partner system remains authoritative)
- `ark.calculator.evaluate` (only for reviewed, allowlisted formulas)

All interfaces require versioned schemas, typed inputs, bounded queries, explicit authorization, deterministic errors, and audit references.

## 9. Acceptance tests

- Index can be deleted and rebuilt from canonical source.
- Retrieved passages include exact document/version references.
- Tampered file fails checksum verification.
- Restricted accession data is not returned to unauthorized roles.
- Prompt-injection text in a book cannot trigger a tool action.
- Calculator rejects invalid units, out-of-range inputs, and unreviewed formula IDs.
- Offline export can be restored and verified without a hosted service.

## 10. Implementation sequence

1. Commit ARK schemas and catalogue metadata.
2. Add a document manifest and checksum verification utility.
3. Add read-only catalog and search interfaces.
4. Add permission-aware citation responses.
5. Add calculator registry with test vectors.
6. Add export and restore workflow.
7. Evaluate model-provider and skills registry integrations.

## 11. Maturity

This document is L1–L2. It does not establish that the interfaces or indexing services have been implemented, tested, deployed, or secured.
