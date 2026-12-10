# Sprint 003 — Recovery and Reconciliation Wave 3

**Branch:** `sprint-003/recovery-reconciliation-wave-3`  
**Base:** `sprint-003/persistent-coordination-wave-2`  
**Scope:** read-only inspection of persistent task coordination evidence.

## Implemented in this wave

- `src/agence/recovery-inspector.mjs` adds `inspectTaskRecovery`, a read-only inspector for one actor/idempotency-key/task/fingerprint tuple.
- It verifies the ledger chain first when the store exposes `verifyChain`; an invalid chain prevents event interpretation.
- It distinguishes `NOT_FOUND`, `TERMINAL_CONFIRMED`, `ACCEPTED_ONLY_INDETERMINATE`, `ORPHANED_TERMINAL`, claim/terminal mismatches, malformed records, and read/integrity failures.
- Every result explicitly sets `automatic_action: NONE` and `safe_to_redispatch: false`.
- `tests/agence/recovery-inspector.test.mjs` covers normal completion, missing claims, accepted-only ambiguity, orphaned terminal records, invalid ledger integrity, fingerprint mismatch, and invalid inputs.
- The inspector is exported from the Agence module index.

## Recovery rules

| Observed evidence | Classification | Required handling |
|---|---|---|
| No accepted or terminal event | NOT_FOUND | Verify caller inputs and search scope |
| Matching accepted and terminal pair | TERMINAL_CONFIRMED | Review persisted terminal result |
| Matching accepted event only | ACCEPTED_ONLY_INDETERMINATE | Reconcile external dispatch evidence; never blindly redispatch |
| Terminal event without accepted event | ORPHANED_TERMINAL | Quarantine for manual ledger review |
| Fingerprint or metadata mismatch | CLAIM_MISMATCH / TERMINAL_MISMATCH | Manual review |
| Invalid hash chain | LEDGER_INTEGRITY_FAILURE | Stop interpreting ledger contents |

- `src/agence/recovery-ledger-scan.mjs` adds `inspectRecoveryLedger`, which builds a read-only queue across all recognized task coordination event pairs and summarizes classifications without writing to the ledger.
- The batch scan reports unclassified task events separately and stops before interpreting records if ledger integrity verification fails.
- `tests/agence/recovery-ledger-scan.test.mjs` covers completed and accepted-only tasks in one scan, integrity failure, unclassified events, and invalid store contracts.

## Explicit limitations

- This inspector is read-only; it does not repair records, append events, retry tasks, or contact external adapters.
- A valid local hash chain demonstrates internal consistency of the file, not authenticity against a malicious rewrite or tamper-proof storage.
- The local JSONL store remains scoped to one store instance and one cooperating Node process.
- An accepted-only record cannot establish whether dispatch began or completed. Reconciliation requires independent evidence from the adapter/system that performed the work.
- No production dispatch, live mode, trusted identity provider, external queue, Make activation, virtual machine, or physical GPU execution is enabled.
- Tests are committed but not reported as passing until executed in a reproducible environment and/or successful CI.

## Acceptance gates

- [ ] Execute the focused inspector tests and full `npm run validate:all` suite.
- [ ] Resolve the previously observed GitHub Actions startup failure and obtain actual job evidence.
- [ ] Add authenticated operator authorization before exposing recovery inspection through a remote API.
- [ ] Design an independently auditable reconciliation record format before implementing any write-capable recovery operation.
