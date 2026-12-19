# SETA Continuity XXXXL Sprint 001 — Plan

- **Sprint ID:** SETA-CONTINUITY-XXXXL-001
- **Program:** SETA Independence 001
- **Window:** 2026-12-18 through 2027-01-31
- **Status:** In progress; initial documentation and deterministic policy slice committed; work items are not complete until evidenced
- **Execution mode:** Documentation-first, no-new-spending, safe implementation and verification
- **Repository:** setaintelteam/Agence-by-SETA
- **Branch:** research/human-canine-vitalistics-ark-online-001
- **PR:** Existing draft PR #17 only; do not merge

## Mission statement

Deliver a practical continuity beta that preserves Agence's essential local workflows when internet and hosted model services are unavailable, and restores external connectivity through authorized routes when available.

## Guardrails

- No merge and no writes to main.
- Do not modify PR #15 or #16.
- Preserve PR #17 as draft.
- No new spending or hardware purchases without separate approval.
- No Make operations or duplicate automations.
- No unauthorized Wi-Fi access, ISP circumvention, radio operation outside applicable rules, or unrestricted proxy.
- No claim that GPT Enterprise or the OpenAI API runs offline.
- No claim that mesh networking creates global internet access without an upstream.
- Do not store secrets in repository files.
- Separate proposed, implemented, simulated, tested, and blocked status.

## Workstreams and deliverables

### WS-01 — Architecture and governance
- ACI-001 architecture and operating modes.
- Threat model and trust boundaries.
- Decision register entries for unresolved platform choices.
- Service inventory and dependency map.

### WS-02 — PMA-001 offline intelligence
- Local model adapter contract.
- Runtime and license evaluation matrix.
- Offline retrieval design.
- Resource profile and reproducible benchmark protocol.
- Network-denial tests for offline mode.
- Human review and evidence labeling.

### WS-03 — INT-001 / EXT-001 networking
- Local LAN topology and service discovery.
- Authenticated node enrollment.
- Default-deny boundary between Intramesh and Extramesh.
- Controlled gateway and explicit reconnect workflow.
- Network isolation and failover tests.

### WS-04 — GIT-001 repository continuity
- Local clone and bare mirror procedure.
- Local branch/commit/diff/test workflow.
- Offline dependency and toolchain cache inventory.
- Sync checklist: fetch, inspect divergence, review, then approve push.
- Preserve existing branch/PR restrictions.

### WS-05 — DAT-001 / COM-001
- Local event journal and sync metadata.
- Encrypted backup/restore procedure.
- Local messaging and file transfer contract.
- Partition/conflict behavior and retention policy.

### WS-06 — CONNECT-001
- Authorized upstream classes and provider-term review.
- Local-only fallback behavior.
- Gateway monitoring and manual disable.
- Sponsored/community connectivity model and transparent operating-cost register.
- No live deployment until site permission, provider authorization, equipment and security review exist.

### WS-07 — Verification and release
- Automated unit/contract tests.
- No-WAN integration test.
- Clean restore drill.
- Security review and unresolved-risk register.
- January continuity beta report.

## Schedule and gates

| Target | Gate | Exit evidence |
|---|---|---|
| Dec 20 | Architecture baseline | Reviewed specs, dependencies, open decisions |
| Dec 27 | Local workflow baseline | Local Git and docs workflow on one host; reproducible procedure |
| Jan 7 | Offline application alpha | Agence local endpoint and offline-mode tests |
| Jan 15 | Local PMA alpha | Actual local inference run, model provenance, resource and latency record |
| Jan 22 | Multi-node continuity | Authenticated local peer test, messaging and isolation evidence |
| Jan 26 | Recovery qualification | Backup restore and no-WAN recovery evidence |
| Jan 31 | Continuity beta decision | Acceptance matrix, limitations, risks, and release recommendation |

## Required status vocabulary

- **PLANNED:** specification or backlog only.
- **IMPLEMENTED:** code/configuration exists in the target branch.
- **SIMULATED:** behavior tested only with fixtures or mocks.
- **TESTED:** reproducible test executed against the stated target.
- **VERIFIED:** evidence reviewed against acceptance criteria.
- **BLOCKED:** dependency, access, hardware, legal, safety, or test gap prevents completion.

## Definition of done

The sprint is complete only when:
1. All required documents are indexed.
2. Local Agence, local Git, and local knowledge workflows are tested without WAN.
3. PMA runs an actual local model with remote network access disabled.
4. Intramesh access is authenticated and isolated from guest/external traffic.
5. Backup restoration is demonstrated.
6. Gateway behavior is tested with primary, alternate, and no-upstream cases where authorized test equipment and service are available.
7. Security and known limitations are recorded.
8. No prohibited branch/PR action occurred.

## Risks and dependencies

- Suitable host hardware and memory for local model inference.
- Model license, file size, and compatible runtime.
- iPadOS limitations for hosting server workloads.
- Network equipment, site permission, upstream service, and power.
- ISP terms and legal/regulatory requirements for community connectivity.
- Local DNS, certificate, identity, and key recovery choices.
- Test time and availability of a second authorized node.

If a physical dependency is unavailable, the deliverable remains a documented/tested software contract or simulated test, not a claimed live deployment.

## Milestone 002 — GIT-001 offline repository continuity

- Added a local Git bundle create/verify/restore utility.
- Added six automated tests and a repository recovery runbook.
- Runtime test execution and workstation restore drill remain pending.

## Immediate next tasks

1. Review existing Agence service boundaries and current build/test commands.
2. Inventory local-host and iPad client requirements.
3. Select a candidate local model only after license and resource evaluation.
4. Add testable offline-mode contracts before integrating a runtime.
5. Build the local Git procedure and verify it on a clean clone.
6. Prototype local-only networking with existing authorized equipment.
