# Sprint 004 — Universal Arithmetic and ARK Retrieval

**Sprint ID:** SPRINT-004  
**Status:** Open; initial execution started  
**Planning date:** 2026-12-12  
**Effort model:** 40 focused work-hours, organized as five 8-hour blocks. This is a work plan, not a claim of continuous background execution or elapsed hours.  
**Branch:** research/human-canine-vitalistics-ark-online-001  
**Spending constraint:** no new paid services, infrastructure, hardware or subscriptions.

## Mission

Turn the universal arithmetic library from a growing set of drafts into a consistently indexed, testable, reviewable collection, while advancing ARK from in-memory catalogue demonstrations toward safe local Markdown retrieval. Build a reusable framework for the wider practical-skills encyclopedias.

## Workstreams and acceptance gates

### S4-A — Arithmetic series and exact unit system (P0)
- Repair the A03 test-source formatting defect and preserve exact rational arithmetic.
- Author A04 Measurement and Unit Conversion with worked examples, practice, answer key and explicit metrology review status.
- Add edition-neutral vectors and exact BigInt tests for length, mass, volume, time, temperature, area and dimension rejection.
- Add A04 to indexes, backlog, checklist and ARK registration queue.
- Carry A05–A10 forward in dependency order.

**Acceptance:** vectors are valid JSON; test source parses; all deterministic tests pass from a clean checkout; units, dimensions, offsets and rounding rules are documented; no unreviewed metrology claim is called approved.

### S4-B — ARK canonical Markdown retrieval (P0)
- Specify path allow-listing and canonical book-root resolution.
- Resolve only repository-contained Markdown paths; reject traversal, absolute paths, symlink escapes and unsupported extensions.
- Return bounded excerpts with stable book/edition/path/line metadata.
- Keep retrieval read-only; do not execute Markdown, scripts, embedded commands or generated instructions.
- Add negative tests for traversal, unknown editions, oversized requests, missing files and malformed records.

**Acceptance:** tests prove only allow-listed local files can be read; retrieval is bounded and deterministic; no network or write operation is introduced.

### S4-C — Universal practical-skills book template (P1)
- Create reusable chapter template with prerequisites, learning outcomes, tools/materials, safety, procedures, quality checks, common errors, practice, assessment rubric, source register and review status.
- Separate knowledge checks from demonstrated competence.
- Pilot with a low-risk topic such as document/file organization or measurement literacy.
- Require qualified review for medical, emergency, animal-care, electrical and other high-impact content.

**Acceptance:** pilot is clearly a draft; assessment criteria are observable; safety and referral boundaries are explicit.

### S4-D — Reproducible validation and CI evidence (P0)
- Repair syntax/test failures discovered by inspection.
- Confirm package scripts, lockfile status and supported Node version.
- Run focused tests and full repository suite from a clean checkout where execution is available.
- Diagnose hosted workflow triggers and capture actual run URL, commit SHA, jobs and conclusion.
- Do not claim a pass where no run exists.

**Acceptance:** reproducible commands and actual output are recorded; startup, schema and test failures are distinguished.

### S4-E — Provenance, translation and publication governance (P1)
- Define source registry fields: title, issuing body/author, edition/date, URL or identifier, access date, pinpoint location, rights/license and claims supported.
- Define translation states: draft, bilingual review, subject review, approved; no silent fallback to unreviewed editions.
- Add book version, change history, reviewer, review scope, accessibility and withdrawal/supersession records.
- Preserve distinctions among authored, tested, reviewed, accepted and published.

**Acceptance:** each book has a traceable provenance and rights record; no book is called published solely because a file exists.

## 40-hour execution blocks

| Block | Hours | Focus | Evidence |
|---|---:|---|---|
| 1 | 8 | Repair A03; author and test A04 | Exact vectors, test output, book |
| 2 | 8 | ARK safe Markdown resolver design and implementation | Resolver, path-security tests |
| 3 | 8 | Practical-skills template and pilot volume | Template, rubric, pilot draft |
| 4 | 8 | Clean-checkout/CI diagnosis, source registry, localization workflow | Run evidence, provenance schema/docs |
| 5 | 8 | Integration, security review, index/checklist updates and sprint review | Acceptance matrix and carryover |

## Explicit non-goals

- No claim that the library contains all human knowledge or all skills.
- No unhackable/security-guarantee claims.
- No live multi-user ARK deployment, cloud database, external model execution or production publishing.
- No automatic approval of generated content or translations.
- No physical manufacturing, medical treatment, animal experimentation or human longevity intervention.
- No new spending or Make activation.
- No PR merge without explicit authorization.

## Entry conditions and known gaps

- PR #17 remains open and draft; mergeability is not established.
- A03 is authored, but its committed test source needs a syntax repair and a clean-checkout run.
- A04 and later volumes remain incomplete.
- ARK index is in-memory; canonical Markdown retrieval and secure path resolution are not implemented.
- No full practical-skills template/pilot book is present.
- Hosted CI evidence for the latest branch is not established.
- Translation, rights, source review, accessibility and publication approval remain open.

## Definition of done

- [ ] S4-A A03 repaired; A04 book/vectors/tests authored and verified.
- [ ] S4-B bounded, read-only Markdown resolver and path-security tests pass.
- [ ] S4-C practical-skills template and pilot authored with assessment rubric.
- [ ] S4-D clean-checkout test output and hosted CI evidence recorded, or blockers precisely documented.
- [ ] S4-E source/rights and translation review workflow documented.
- [ ] Indexes, missing-work register, checklist and execution log synchronized.
- [ ] PR description accurately reflects evidence and limitations.
- [ ] Unfinished work carried forward; no false completion claims.
