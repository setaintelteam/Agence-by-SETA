# SETA-006 — Product Intake, Approval and Allocation Workflow

- **Document ID:** SETA-PRODUCT-INTAKE-APPROVAL-ALLOCATION-006
- **Version:** 1.0.0
- **Status:** Implemented in repository; runtime execution pending
- **Branch:** `research/human-canine-vitalistics-ark-online-001`
- **Predecessor:** SETA-005 Unified Product Registry Implementation

## 1. Purpose

SETA-006 establishes a controlled intake path before a proposed product becomes a catalog record or receives a permanent Product ID. It separates submission, review, decision, allocation and lifecycle management.

## 2. Workflow

1. **Submit:** create a unique intake record with submitter, product name, family/class proposal, description, proposed owner and steward.
2. **Screen:** validate required fields and compare normalized names against existing registry entries. A match is a review flag, not an automatic legal conclusion.
3. **Assign stewardship:** a designated reviewer confirms the responsible product steward and scope.
4. **Review rights:** record ownership, license and brand review independently. `PENDING`, `DISPUTED` or `RESTRICTED` blocks approval. `NOT_APPLICABLE` must be an explicit reviewed determination.
5. **Decide:** approve, reject or request information. Every decision must cite a durable evidence reference and identify the decision-maker and timestamp.
6. **Allocate:** only an `APPROVED` intake may receive the next unused family/class sequence. Allocation does not establish legal ownership, trademark clearance, certification or release readiness.
7. **Register:** after allocation, create the product catalog record and retain the intake and decision references.
8. **Manage lifecycle:** record permitted state transitions as append-only events. `RETIRED` is terminal in this workflow.

## 3. Intake status model

`SUBMITTED → IN_REVIEW → NEEDS_INFORMATION / APPROVED / REJECTED → ALLOCATED`

A request returned for information re-enters review after the missing evidence is supplied. Rejected submissions remain in the history; do not recycle intake identifiers.

## 4. Allocation policy

- Product ID shape remains `SETA-[FAMILY]-[CLASS]-[NNNN]`.
- The allocator scans the current registry and returns the lowest unused positive sequence for that family/class.
- Allocation is a proposal until the resulting registry commit is reviewed and recorded.
- The allocator is deterministic for a given registry snapshot. Concurrent allocation attempts must be serialized by the maintainer; this implementation is not a distributed lock or atomic reservation service.
- Never silently rename or overwrite an existing product record. Name collisions require human review; distinct products may share similar names only with a documented decision.

## 5. Decision and history records

Decision events are immutable JavaScript objects and require intake ID, decision, actor, timestamp and evidence reference. The caller is responsible for storing events append-only in version control. Git history alone is not a substitute for a structured decision register.

## 6. Lifecycle transitions

Allowed progression is staged: IDEA → SPECIFIED → DESIGNED → PROTOTYPE → TESTING → VERIFIED → PILOT → RELEASED → SUPPORTED. PAUSED can resume at an explicitly selected prior stage. RETIRED is terminal. Direct jumps are rejected; exceptions require a separately reviewed policy change, not an undocumented bypass.

## 7. Deliverables

| Artifact | Purpose |
|---|---|
| `schemas/product-registry/intake-1.0.0.schema.json` | JSON Schema contract for intake records |
| `data/product-registry/intake-queue-1.0.0.json` | Empty initial intake queue; no submissions fabricated |
| `src/product-registry/intake.mjs` | Intake validation, duplicate screening, deterministic ID allocation, transition rules and decision events |
| `tests/product-registry/intake.test.mjs` | Automated tests for core workflow rules |

## 8. Verification

Run from repository root with Node.js:

```sh
node --test tests/product-registry/validate.test.mjs tests/product-registry/intake.test.mjs
node src/product-registry/validate.mjs
```

The source and tests are committed artifacts. Runtime execution and JSON Schema engine conformance remain pending until run in a checkout. No live intake has been submitted and no real Product ID has been allocated by this milestone.

## 9. Governance and safety

- The intake queue contains no personal identity documents, credentials, private contact details or confidential supplier records.
- A registry owner field is an administrative assertion, not a legal title opinion.
- A brand review flag is not trademark clearance or registration.
- Third-party licenses and contributor rights require human review of source documents.
- Never include sensitive family, religious, fraternal, health or unrelated personal details in public product records.
- No manufacturing, customer release, public launch, deployment or spending authorization is granted by SETA-006.

## 10. Acceptance checklist

- [x] Intake schema and empty queue created.
- [x] Required intake and review fields validated.
- [x] Duplicate-name screening implemented.
- [x] Allocation blocked until approved and rights reviews are complete.
- [x] Sequential family/class ID selection implemented.
- [x] Lifecycle transition guard implemented.
- [x] Evidence-backed immutable decision event helper implemented.
- [x] Automated tests authored.
- [ ] Execute test suite and validator in a local checkout.
- [ ] Review JSON Schema with a standards-compliant engine.
- [ ] Human governance approval of the workflow before real intake use.
