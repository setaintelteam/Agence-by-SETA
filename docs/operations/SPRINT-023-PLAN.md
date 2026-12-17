# Sprint 023 — XXXXXL Release Orchestration & Evidence Pipeline

**Opened:** 2026-12-16  
**Planned effort:** 90 engineering hours  
**Execution posture:** Local-only, dry-run, no new spending

## Objective
Implement a deterministic planner that validates the Sprint 022 manifest, inspects actual artifact bytes, verifies SHA-256 digests, and emits a machine-readable evidence plan. It must never upload, publish, sign, or authorize production promotion.

## Workstreams
| Workstream | Planned | Deliverable |
|---|---:|---|
| A — Planner contract | 10h | Output schema and status semantics |
| B — Local orchestrator | 16h | CLI, explicit inputs, structured output |
| C — Integrity checks | 14h | SHA-256 and missing/mismatch handling |
| D — Filesystem safety | 12h | Path and symlink boundary checks |
| E — Automated tests | 14h | Synthetic temporary artifact cases |
| F — Pipeline integration | 8h | npm scripts and validation wiring |
| G — Platform readiness | 8h | Offline six-platform metadata roadmap |
| H — Evidence and handoff | 8h | Execution log and next gate |
| **Total** | **90h** | |

## Acceptance criteria
- Invalid manifests rejected before artifact inspection.
- Explicit artifact directory; no implicit current-directory scan.
- Missing files and mismatches block the plan.
- Path traversal and symlink escapes rejected.
- SHA-256 computed from actual bytes.
- Success labelled ready for human review, never production-ready.
- Output declares local dry-run, no network, and publication false.
- Tests cover verified, missing, mismatched, unsafe, and missing-argument cases.
- validate:release-plan included in validate:all.

## Non-goals
No native builds, signing-key handling, credentials, store APIs, uploads, releases, or production promotion. No new paid services.
