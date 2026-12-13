# BEON Record Engine — Implementation Backlog v1.0

**Status:** Planned; no software implementation claimed.

## Phase 0 — Documentation baseline

- [x] Foundation charter
- [x] Evidence Arithmetic specification
- [x] Human Continuity and Privacy standard
- [x] Civilization Recovery framework
- [x] Reusable record template
- [x] Provenance and integrity specification
- [x] Review and correction workflow
- [x] Validation test cases
- [x] Master index

## Phase 1 — Schema and validation

- [ ] Define a machine-readable schema for record metadata.
- [ ] Define controlled vocabularies and schema versioning.
- [ ] Validate required fields and stable IDs.
- [ ] Validate cross-references and prevent broken record links.
- [ ] Add synthetic fixtures for each record type.

**Acceptance:** valid records pass; malformed records fail with clear, non-destructive messages.

## Phase 2 — Evidence inventory

- [ ] Define private evidence storage interface.
- [ ] Generate manifests for user-selected files.
- [ ] Calculate SHA-256 digests using a trusted implementation.
- [ ] Track originals, working copies, and transformations.
- [ ] Export a privacy-reviewed manifest.

**Acceptance:** hashes can be independently reproduced; no sensitive original is uploaded to a public repository by default.

## Phase 3 — Review and correction

- [ ] Implement reviewer checklist.
- [ ] Record review decisions and limitations.
- [ ] Append correction events.
- [ ] Preserve revision history.
- [ ] Add conflict and unresolved status handling.

**Acceptance:** no silent overwrites; every decision is attributable to a dated review event.

## Phase 4 — Privacy and safety checks

- [ ] Add local pre-publication privacy checklist.
- [ ] Flag likely addresses, contact details, and identifiers for human review.
- [ ] Add public/private/restricted classification.
- [ ] Add safety escalation prompts for imminent danger.
- [ ] Test false positives and false negatives using synthetic data.

**Acceptance:** automated flags are advisory; a human approves publication.

## Phase 5 — BEON book integration

- [ ] Link Evidence Arithmetic, Human Continuity, and Civilization Recovery.
- [ ] Add examples using synthetic data.
- [ ] Create cross-book references and glossary.
- [ ] Add release notes and change log.

**Acceptance:** each book uses the same record vocabulary and correction process.

## Constraints

- Documentation first.
- No new spending authorized.
- Do not introduce paid infrastructure or external services without explicit approval.
- Do not claim production readiness, autonomous proof, or successful execution until implemented and tested.
- Keep sensitive personal evidence outside the public repository.
