# Sprint 020 — Provider Error Normalization, Retry Safety and Version Compatibility

**Opened:** 2026-12-15  
**Planning ceiling:** 40 focused engineering hours; elapsed time is not measured.  
**Posture:** documentation-first, offline, TEST_ONLY, no new spending.  
**Status:** initial implementation slice committed; full sprint remains open.

## Mission
Build a deterministic resilience boundary around the Sprint 019 provider-adapter contract. Normalize heterogeneous provider failures into stable Agence codes, classify whether retry is safe, and make adapter version compatibility explicit. No network calls, provider credentials, live dispatch, or automatic waiting are introduced.

## Work allocation
| Workstream | Planned hours | Priority |
|---|---:|---|
| Error taxonomy and safe normalization | 7 | P0 |
| Retry classification and side-effect certainty | 9 | P0 |
| Adapter semantic-version compatibility | 6 | P0 |
| Negative tests and schema/contract review | 7 | P0 |
| Documentation, CI and handoff | 6 | P0 |
| Security review and next-sprint design | 5 | P1 |
| **Total** | **40** | |

## Implemented initial slice
- Stable error normalization for common HTTP statuses and selected provider error codes.
- Provider-supplied error messages are not copied into normalized diagnostics.
- Unknown side-effect state defaults to effect_possible.
- Retry-after delays are bounded to five minutes.
- Automatic retry is denied unless the operation is known to have had no effect; transient errors additionally require guaranteed idempotency.
- Ambiguous effects never automatically retry.
- Version checks support same-major minimum compatibility and explicit inclusive ranges.
- Focused unit tests cover normalization, retry safety and version compatibility.

## Remaining
1. Add a versioned normalized-error JSON Schema and synthetic fixtures.
2. Test provider-specific error mapping precedence and malformed payloads.
3. Define retry policy interaction with adapter timeout/cancellation and task deadlines.
4. Add compatibility fixtures for minimum/maximum versions and breaking major upgrades.
5. Wire focused validation into aggregate CI and run it on the exact PR head.
6. Review retry semantics against the base provider-adapter contract before any provider certification.
7. Keep durable idempotency and provider-specific reconciliation as separate unqualified work.

## Acceptance gates
- Stable error codes and safe generic diagnostics.
- No automatic retry when side effects are possible or confirmed.
- Rate-limit delay bounded and explicit; no hidden sleeps.
- Compatibility checks deterministic and fail closed.
- Hosted CI passes on exact final head before verified status is claimed.

## Explicit non-goals
No live provider integrations, credentials, API calls, external writes, automatic retry execution, durable idempotency database, paid infrastructure or production deployment.
