# Sprint 005 — Recovery Audit, Continuity, and Operational Readiness

**Window:** 2026-12-10 onward  
**Branch:** `sprint-004/active-execution` (continuation branch; do not rename or merge without approval)  
**Theme:** Make SF-001 recovery decisions independently reviewable and make the wider execution system easier to validate without activating production services.

## Sprint objective

Build an auditable continuity layer across the SF-001 Recovery Authority, Trust Authority, and Recovery Execution Bridge. Expand the work beyond a single feature into implementation, evidence, governance, integration, and readiness workstreams. Keep every capability simulation/test-only until its own acceptance evidence exists.

## Workstreams

### W1 — Recovery reconciliation and continuity anchor
- [x] Implement read-only recovery/trust audit reconciliation.
- [x] Detect approved decisions with no execution event.
- [x] Detect expired unexecuted approvals, mismatched actions/targets, and orphan recovery execution events.
- [x] Add a caller-administered continuity anchor for both audit-log heads.
- [x] Detect anchored truncation/divergence and refuse backward anchor movement.
- [ ] Execute tests in a clean checkout and record exact runtime evidence.
- [ ] Review anchor-store separation, write authorization, backup, and recovery procedures.

### W2 — Evidence packaging
- [ ] Define a deterministic audit report export format with schema and checksum.
- [ ] Add report provenance: source formats, sequence/head references, auditor version, and explicit clock limitations.
- [ ] Add fixture-based examples for clean, pending, expired, mismatch, orphan, and rollback cases.
- [ ] Ensure exports contain no private keys, secrets, or unnecessary personal data.

### W3 — Trust and recovery governance
- [ ] Specify approver enrollment, separation of duties, signer lifecycle, and emergency suspension policy.
- [ ] Define independent root-key custody and root replacement runbook; do not implement root replacement as an ordinary in-band operation.
- [ ] Define audit-anchor administration and escalation when the anchor itself is unavailable or suspect.
- [ ] Add a threat review for malicious operator callbacks, replay, compromised approvers, clock rollback, and storage rollback.

### W4 — Integration contracts
- [ ] Add a read-only status contract for the Agence command gateway and SREEK OS control plane.
- [ ] Define a test-only SF-001 ledger event envelope for task, authorization, and recovery lifecycle events.
- [ ] Specify adapter conformance requirements without selecting a production database.
- [ ] Preserve explicit simulation/live separation and prohibit physical-resource claims from simulation outputs.

### W5 — Validation and delivery
- [ ] Run all Node tests in a clean checkout when an execution environment is available.
- [ ] Repair workflow triggers and obtain a valid hosted CI run with actual jobs.
- [ ] Add dependency-lock reproducibility and repository-wide test discovery.
- [ ] Review open issues and update acceptance evidence; do not close issues based only on documentation.
- [ ] Publish a sprint evidence matrix with implemented, tested, hosted-verified, and deferred columns.

## Implemented in the initial increment

- `src/persistence/sf001-recovery-audit-continuity.mjs`
- `tests/persistence/sf001-recovery-audit-continuity.test.mjs`
- Architecture and execution-log updates.

The auditor verifies both source authorities before reconciling their records. It reports `executed`, `pending`, `expired_unexecuted`, `execution_mismatch`, `orphan_execution_event`, and `out_of_band_required`. A separate injected anchor store can retain the recovery and trust heads. The module is read-only with respect to both authorities; only the explicit `recordAnchor()` operation writes to the anchor store.

## Acceptance gates

1. Invalid source audit logs must stop reconciliation.
2. An approved signer action must map to exactly one deterministic Trust Authority event with matching action, key ID, and purpose.
3. Missing execution must remain visible as pending or expired, not silently pass.
4. Recovery-prefixed trust events without an approved proposal must be flagged.
5. A retained anchor must detect truncation or a different hash at its retained sequence.
6. Anchor writes must be monotonic and explicit; the auditor must not silently create or update anchors during a read-only audit.
7. Root replacement remains out-of-band.
8. No report may claim independent administration merely because a separate store interface was injected.
9. No tests or hosted CI may be called passing without actual execution evidence.

## Constraints and non-goals

- No production activation, live Make scenario changes, or external identity-provider setup.
- No production SF-001 backend selection or durability claim.
- No HSM, hardware security module, distributed consensus, multi-host lock, or threshold-signature claim.
- No rented VPS or physical GPU execution.
- No automated root-key replacement.
- No changes to `main`.

## Definition of done

Sprint 005 is complete only when all required gates have evidence, deferred items are explicitly accepted or carried forward, a clean test run is recorded, hosted CI has a valid run with jobs, and a human-reviewed security/governance decision is attached. A plan or code commit alone does not satisfy completion.
