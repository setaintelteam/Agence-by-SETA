# SF-MASTER-001 — Canonical Task Registry and Acceptance Standard

**Record ID:** SF-MASTER-001  
**Status:** Proposed governance baseline; adoption requires review  
**Target:** 1,500,000 accepted tasks  
**Checkpoint:** 2030-12-31  
**Canonical repository:** setaintelteam/Agence-by-SETA  
**Operating posture:** no new spending; documentation-first; test-only until separately authorized

## 1. Purpose

Establish one auditable definition of a task and one counting rule across Make, Agence by SETA, SREEK SETA LLM, Digital Reality, GOBOS SlyBOAT, TRINE, TRIKA, Arithmetic, and SREEK organization/operations.

A scenario, idea, document, generated task proposal, or passing API call is not automatically an accepted task.

## 2. Task lifecycle

| State | Definition | Counts toward target? |
|---|---|---:|
| PROPOSED | Candidate work item; not yet registered | No |
| REGISTERED | Unique ID, owner, scope, dependencies and acceptance criteria recorded | No |
| IMPLEMENTED | Required artifact or source change exists | No |
| TESTED | Required automated/manual tests executed and evidence retained | No |
| REVIEWED | Independent reviewer confirms acceptance criteria and evidence | No |
| ACCEPTED | Review passed; acceptance receipt committed and ledger reconciled | Yes |
| BLOCKED | Progress cannot continue; reason and unblock condition recorded | No |
| DEFERRED | Explicitly postponed with rationale | No |
| REJECTED | Duplicate, invalid, unsafe, out of scope or failed acceptance | No |

Reopening an accepted task requires a superseding revision and must not create a second count for the same logical task.

## 3. Required task record

Every registered task must contain:

- `task_id`: immutable unique identifier.
- `title` and `description`: bounded, testable scope.
- `workstream`: one canonical project domain.
- `status`: lifecycle state from this standard.
- `owner`: accountable maintainer or role; never imply an assignment that has not occurred.
- `created_at` and `updated_at`: ISO-8601 timestamps.
- `dependencies`: registered task IDs; no implicit or unresolved dependency.
- `acceptance_criteria`: observable pass/fail conditions.
- `implementation_refs`: commit, file, scenario, or artifact references.
- `test_evidence`: exact command/test/workflow and result.
- `review_evidence`: reviewer, date, scope and outcome.
- `acceptance_receipt`: immutable reference created only after review.
- `supersedes` / `duplicate_of`: used for reconciliation, never silent deletion.

## 4. ID and duplicate rules

1. Do not invent or allocate numeric IDs until the canonical registry and existing ID namespaces have been reconciled.
2. Proposed work-package labels are not registered IDs.
3. One logical deliverable has one canonical task ID, even if it touches multiple systems.
4. A Make scenario ID is an external implementation reference, not a master task ID.
5. GitHub issue numbers, commit SHAs and workflow run IDs are evidence references, not task IDs.
6. Duplicate detection must consider normalized title, workstream, scope, dependencies and implementation references.
7. Preserve legacy IDs and map them; never rewrite history to make counts appear larger.

## 5. Acceptance receipt

An acceptance receipt must identify the task ID and revision, acceptance criteria, implementation commit(s), exact test commands and outcomes, hosted workflow run IDs where applicable, reviewer, timestamp, and evidence links. It must be committed to the repository and indexed by the ledger before the task counts.

A green CI check is evidence only for the tests it actually ran. It does not prove production deployment, security certification, clinical validity, physical hardware execution, or external integration beyond its scope.

## 6. Dependency and gate rules

- Dependencies must reference registered task IDs.
- Reject cycles and missing dependency IDs.
- A task cannot be ACCEPTED while required dependencies are not ACCEPTED, unless a documented dependency waiver is approved by the designated maintainer and the acceptance criteria explicitly permit it.
- Live side effects, paid services, sensitive data, and destructive operations require separate explicit authorization; task acceptance is not authorization to execute them.
- Unknown modes fail closed. Keep TEST_ONLY, SIMULATION and LIVE distinct.

## 7. Workstream taxonomy

Canonical workstreams:

- MAKE-MIGRATION
- AGENCE-CORE
- SREEK-SETA-LLM
- DIGITAL-REALITY
- GOBOS-SLYBOAT
- TRINE
- TRIKA
- ARITHMETIC-SF001
- SREEK-OPERATIONS
- RESEARCH-PROVENANCE
- SECURITY-GOVERNANCE

A task may reference multiple systems but has one primary workstream and one canonical ID.

## 8. 1,500,000-task target accounting

The target counts unique ACCEPTED task IDs only. Report separate totals for PROPOSED, REGISTERED, IMPLEMENTED, TESTED, REVIEWED, ACCEPTED, BLOCKED, DEFERRED and REJECTED.

Do not publish a completion percentage until:
- the legacy ID inventory is reconciled,
- duplicate and superseded records are resolved,
- accepted receipts are machine-verifiable,
- the ledger can be independently recomputed.

The 2030-12-31 checkpoint is a planning target, not evidence of feasibility or completion. Publish required daily/weekly acceptance rates only after a verified baseline denominator and remaining-work inventory exist.

## 9. Initial proposed work packages (not registered task IDs)

| Proposal label | Scope | Dependencies | Exit criteria |
|---|---|---|---|
| SF-MASTER-REV-001 | Reconcile legacy IDs across repository and Make | Existing inventories | One mapping table; collisions and gaps explicitly listed |
| SF-MASTER-REV-002 | Define machine-readable task schema and validator | REV-001 | Valid/invalid fixtures; deterministic validation |
| SF-MASTER-REV-003 | Dependency graph and duplicate validator | REV-001, REV-002 | Missing IDs, cycles and duplicate candidates detected |
| SF-MASTER-REV-004 | Acceptance receipt schema and verifier | REV-002 | Receipt rejects missing commit/test/reviewer evidence |
| SF-MASTER-REV-005 | Ledger reconciliation and count report | REV-001–004 | Counts recompute from receipts; no double counting |
| SF-MASTER-REV-006 | Cross-workstream synthetic lifecycle | REV-002–005 | One synthetic task passes intake-to-acceptance in TEST_ONLY |

These labels are proposals only. Assign official IDs only after the ID reconciliation gate.

## 10. Safety, privacy and provenance

Do not put credentials, personal health information, private recordings, or sensitive member data in this public repository. Use synthetic or appropriately licensed data. Preserve source licenses and contributor provenance. Never describe a proposed, simulated, locally tested, or unverified component as deployed or operational.

## 11. Change control

Changes to lifecycle states, counting rules, ID allocation, or acceptance evidence require a documented revision and review. Historical acceptance receipts remain immutable; corrections create a superseding record with an explanation.

## 12. Initial verification status

This document is a proposed standard. It does not claim the canonical task inventory has been reconciled, a machine-readable validator exists, the ledger is operational, or any additional tasks have been accepted.
