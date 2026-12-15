# SF-MASTER Legacy Identifier Inventory 001

**Status:** PARTIAL INVENTORY — NOT RECONCILED  
**Purpose:** Preserve observed identifier namespaces and prevent external references, document labels, and proposals from being miscounted as canonical task IDs.  
**Scope inspected:** Repository tree and referenced governance/architecture/operations records on 2026-12-14/15.  
**Mode:** Documentation-only; no Make scenarios modified or activated.

## 1. Governing rule

The SF-MASTER-001 standard requires one immutable canonical task ID per logical task. It explicitly distinguishes task IDs from Make scenario IDs, GitHub issue numbers, commit SHAs, workflow run IDs, and document names. Proposed work-package labels are not registered IDs. Do not allocate IDs or publish an accepted-task completion percentage until the source inventory, duplicate relationships, and acceptance receipts are reconciled.

This document is an evidence map, not a canonical task registry and not a declaration that any listed item is accepted.

## 2. Identifier namespaces observed

| Namespace | Observed examples | Correct treatment | Evidence / limitation |
|---|---|---|---|
| Make scenario identifiers | `7382557` Task Intake & Safety Orchestrator; `7382549` Universal Task Safety Gate; `7229953` ATM-002 Agence Identity Registry; `7250500` Identity Registry Gateway; `7325527` ATLAS Authorization Evidence Evaluator | External system object references only; never canonical SF-MASTER task IDs | `docs/architecture/MAKE-TASK-ENVELOPE-ADAPTER-MAPPING.md`. The document reports the two intake/gate scenarios inactive. A complete Make export/API inventory was not available in this repository snapshot. |
| Make selector strings | `SCN_7382549` | Transport/configuration selector; retain verbatim as evidence, do not normalize into a task ID | Same adapter mapping document. |
| GitHub issues | #35 SF-MASTER-001; #36 lockfile/checkpoint qualification; #37 Sprint 014/SF-MASTER continuation; #14 developer-agent workforce | Tracking/evidence references; one issue may cover multiple tasks and does not itself prove task registration or acceptance | Repository issue records inspected. |
| GitHub pull requests | #39, #40, #41, #42 and other open draft PRs | Change/review references; not task IDs or acceptance receipts | PR search in this repository. PR #42 remains draft and unmerged at this inventory checkpoint. |
| Git commit SHAs | Commit identifiers cited in sprint logs and PR history | Immutable source revision evidence only | Repository history and execution logs. |
| GitHub Actions workflow run IDs | e.g. `49440135514`, `49440148365` | CI evidence references, scoped to the exact workflow and commit | Sprint 017 execution log; successful runs do not establish production readiness. |
| Document/specification identifiers | `SF-MASTER-001`, `TRINE-001`, `TRIKA-001`, `SETA-TASK-ENVELOPE-001`, `SETA-TASK-LIFECYCLE-001`, `BOOK-OS-001`, `SF-001`, `SETA-VH-001` | Document, contract, system, or specification identifiers; not automatically work-item IDs | Repository documentation index and specification tree. |
| Arithmetic book identifiers | `AAR-001` through `AAR-012` | Book/package catalogue identifiers; not twelve automatically accepted engineering tasks | `docs/architecture/ARITHMETIC-BOOK-SERIES-001.md`, `books/aar-*/manifest.json`, and arithmetic-books examples. |
| Sprint/work-package labels | `S14-A` through `S14-F`; `SF-MASTER-REV-001` through `SF-MASTER-REV-006` | Planning labels only; SF-MASTER-REV labels are explicitly proposals in the governance standard | `docs/operations/SPRINT-014-PLAN.md` and `docs/governance/SF-MASTER-001-TASK-REGISTRY-AND-ACCEPTANCE.md`. |
| Synthetic registry fixture ID | `sfmt-synthetic-001` | Test-fixture identifier only; not an official project task | `examples/sf-master/registry-synthetic-1.0.0.json` explicitly states this limitation. |

## 3. Canonical project artifacts found

The current repository tree contains the SF-MASTER schema, a synthetic registry fixture, validator, runtime helper, tests, and governance contracts:

- `schemas/sf-master-task-registry/1.0.0.schema.json`
- `examples/sf-master/registry-synthetic-1.0.0.json`
- `scripts/validate-sf-master-registry.mjs`
- `src/governance/sf-master-registry.mjs`
- `tests/sf-master-registry.test.mjs`
- `docs/governance/SF-MASTER-001-TASK-REGISTRY-AND-ACCEPTANCE.md`
- `docs/governance/SF-MASTER-REGISTRY-CONTRACT-001.md`

The inspected synthetic fixture contains one REGISTERED test record and expressly disclaims official allocation. Its presence does not establish that the production task inventory is populated. No verified production acceptance receipt archive/index was identified in the inspected tree.

## 4. Duplicate and collision review rules

Do not automatically merge records based on matching numbers or similar titles. For each candidate pair, compare:

1. Original source system and immutable source identifier.
2. Normalized title and bounded objective.
3. Primary workstream and affected systems.
4. Scope, acceptance criteria, dependencies, and deliverable identity.
5. Implementation references and test/review evidence.
6. Supersession, reopening, or split/merge history.

Use explicit `duplicate_of` or `supersedes` relationships only after review. Preserve original identifiers and source references. If one source issue covers multiple independently acceptable deliverables, split only through a reviewed mapping; do not count the issue itself.

## 5. Unresolved inventory gaps

| Gap | Current finding | Required next evidence |
|---|---|---|
| Full Make scenario inventory | Not present as a complete export in the inspected repository tree | Obtain a read-only export or authoritative scenario listing; record retrieval date and source. |
| Legacy Make task-ID mapping | No authoritative crosswalk located | Map each legacy record to a source namespace and candidate logical task; retain collisions unresolved pending review. |
| Repository work-item inventory | Many plans, specs, issues, PRs and artifacts exist, but no complete reviewed one-to-one task crosswalk | Extract candidate deliverables and reconcile duplicates, scope splits, dependencies and ownership. |
| Official task ID allocation | Not established by this inspection | Complete the namespace reconciliation and obtain designated-owner review before allocation. |
| Receipt archive/index immutability | No independently verified append-only archive or signed receipt chain identified | Specify immutable versioning, uniqueness, reviewer separation, correction/supersession and independent recomputation. |
| Accepted task baseline | Not established | Populate only after real task records and verified unique receipts exist; recompute from the canonical registry. |

## 6. Safe next sequence

1. Acquire and preserve a read-only Make export; do not activate or patch scenarios.
2. Enumerate repository candidate work items from plans, issues, PRs and deliverables, keeping source references attached.
3. Normalize candidate title/scope/workstream/dependency fields and generate duplicate candidates without auto-merging.
4. Review collisions and split/merge decisions with the designated owner.
5. Allocate canonical IDs only after approval and validate against the schema.
6. Design and test the immutable acceptance-receipt archive/index separately.
7. Recompute lifecycle totals from canonical records and verified receipts; publish no target percentage before independent reconciliation.

## 7. Evidence boundary

This partial inventory is based on the repository tree and documents available to this work block. It is not a complete Make account export, does not certify all historical identifiers, does not allocate task IDs, and does not establish any new accepted tasks. No hours are claimed. No external writes, Make operations, paid services, deployment, or personal data were used.
