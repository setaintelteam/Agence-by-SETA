# Agence Beta Readiness Matrix 001

**Tracking:** Sprint 033 / Issue #79  
**Candidate lineage:** Sprint 026 branch (PR #65), pending dependency review  
**Status:** Initial evidence-based baseline; not a release approval.

## Status vocabulary
- **Verified baseline:** evidence exists for a named commit and scope.
- **Implemented, revalidation required:** source exists; exact candidate SHA must be tested.
- **Specified only:** contracts/docs exist; runtime is absent or unverified.
- **Open blocker:** required beta acceptance has not been demonstrated.
- **Out of beta scope:** deliberately excluded from the local preview.

| Capability | Current evidence/baseline | Beta status | Required next evidence |
|---|---|---|---|
| Repository/product framing | Root README; maturity rules | Verified baseline | Scope approval |
| Local Console HTTP/UI | Console sources and PR #62/#65 history | Implemented, revalidation required | Clean install + browser-aware smoke + end-to-end test on chosen SHA |
| Loopback / safe local mode | Console security docs and integration map | Implemented, revalidation required | Negative test for remote bind and production startup |
| Task Envelope validation | Schema and validator | Verified baseline, revalidation required | Aggregate CI on candidate SHA |
| Task lifecycle | Deterministic lifecycle helper | Implemented, revalidation required | Success, invalid transition and replay tests |
| Task graph | Bounded local DAG implementation | Implemented, revalidation required | Dependency, retry, cancellation and failure integration tests |
| Audit event contract | Schema/fixture/tests from Sprint 026 | Implemented, revalidation required | Semantic event ordering, uniqueness, replay and digest tests |
| Checkpoint persistence | Local single-writer JSON checkpoint | Implemented, limited | Crash/corruption/recovery tests; explicitly not durable SF-001 |
| Identity provider | VERA boundary contract | Specified only | No production identity in beta; TEST_ONLY negative tests |
| Authorization evaluator | Pure evaluation over resolved evidence | Implemented, limited | Missing/invalid evidence and forbidden-mode tests |
| SF-001 durable storage | Persistence contract and local checkpoint adapter | Specified only / out of beta scope | Separate backend selection and qualification |
| Agent workforce | Operating model and orchestration contracts | Specified/limited | Local bounded DAG only; no autonomous swarm claim |
| Provider adapters | Provider contract and fixtures | Specified/limited | Mock-only conformance tests |
| Make migration | Mapping document | Out of beta scope | No Make runtime dependency |
| TRINE/TRIKA | Specifications and reference packages | Experimental/limited | Exact compiler/build and conformance evidence for any included feature |
| Book-OS | Runtime, schemas and package validators | Implemented, limited | Documented supported path and exact-SHA aggregate validation |
| ATLAS/FVGPU | Architecture and simulation contracts | Out of beta scope | No physical GPU or hosted resource claim |
| Health & Longevity research | Research documents/modules | Out of beta scope for core release | Synthetic/evidence-controlled research only |
| Install/package | package.json and lockfile history | Implemented, revalidation required | Clean checkout + Node version + npm ci |
| Security/privacy/license | Security baseline, LICENSE file | Open review | Secret/media scan, dependency license inventory, distribution review |
| Release package | Draft release notes/previous beta PRs | Open blocker | Exact-SHA evidence bundle and maintainer approval |

## Known critical gaps
1. PR dependency chain is not consolidated. PR #65 is draft and based on Sprint 025; PR #62 and #63 are also open/draft. Later PRs #66–#77 are separate or stacked work and are not automatically part of the candidate.
2. A green check on an earlier candidate SHA does not validate a later head.
3. Local Console task records are ephemeral in memory. Local checkpoint files are not a qualified durable database or ledger.
4. Production authentication, identity-provider integration, multi-tenant authorization and external dispatch are not part of this beta.
5. The repository has a public visibility setting; distribution and IP/license review must be deliberate, especially before publishing binaries or describing legal protections.
6. No deployment or production readiness is inferred from repository content.

## Evidence ledger
| Evidence item | Exact reference | Scope |
|---|---|---|
| Sprint 024 candidate | ea07ef85cc428667e2f42cde6f4cfb9e00a43c6c (PR #62 body) | Clean install, Console smoke, aggregate validation; 182 tests at that historical candidate |
| Sprint 026 code candidate | e94732ea5cec7b7d32055aacf6758b9f7e3a2d13 (PR #65 body) | Clean install, aggregate validation, Console smoke; 196 tests at that historical code SHA |
| Sprint 026 current PR head | 839f99631270126d96505fd1d4f61f8f47e514ba | Draft PR #65; later documentation commits per PR description |
| Sprint 032 head | ea4c7839706128e9e959528869f9e6f7dec8e46d (PR #77) | Checkpoint ownership reference model; separate stacked chain |

Historical evidence is not a current beta release result. Sprint 033 must run required workflows on its exact final candidate SHA.
