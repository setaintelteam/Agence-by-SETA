# SF-001 Recovery Audit & Continuity Authority 001

**Status:** Implementation candidate; tests committed, execution pending.  
**Format:** `SF-001-RECOVERY-AUDIT-CONTINUITY-001`

## Purpose

Reconcile the SF-001 Recovery Authority decision log with the Trust Authority's root-signed execution log, and detect loss or divergence against a separately retained continuity anchor. This module is an audit/reporting component, not an executor.

## Interface

```js
createSf001RecoveryAuditContinuity({
  recoveryAuthority, // verify(), readAuditLog()
  trustAuthority,    // verify(), readAuditLog()
  anchorStore,       // read(), write(anchor)
  clock              // optional Date supplier
})
```

- `audit()` is read-only. It verifies both authorities, reads both logs, reconciles approved decisions, and compares the logs with the retained anchor.
- `recordAnchor()` is an explicit write operation. It writes only to the injected anchor store after validating current source logs and monotonicity.
- The anchor store must be administered and retained separately from both source logs. The software cannot prove that operational separation.

## Reconciliation rules

| Recovery decision | Expected Trust Authority event |
|---|---|
| `suspend_signer` | `signer_unauthorized` for the target key and `sf001.checkpoint.sign` |
| `revoke_signer` | `key_revoked` for the target key |
| `replace_root_authority` | No in-band event; report `out_of_band_required` |

Deterministic event IDs use `sf001-recovery-<proposal_id>`, matching the Recovery Execution Bridge.

## Finding statuses

- `executed`: a matching approved decision and Trust Authority event were found.
- `pending`: a still-valid approved proposal has no corresponding event.
- `expired_unexecuted`: an approved proposal has no event and its validity window has elapsed according to the supplied clock.
- `execution_mismatch`: the deterministic event ID exists but action, target, or required purpose does not match.
- `orphan_execution_event`: a recovery-prefixed Trust Authority event has no corresponding approved recovery proposal.
- `out_of_band_required`: root-authority replacement intent requires a separately controlled procedure.
- `invalid`: a source audit, identity, or report prerequisite failed.
- `anchor_missing`, `anchor_invalid`, `anchor_rollback_or_divergence`: continuity state is absent, malformed, or inconsistent with the current history.
- Overall `valid` is returned only when the anchor is present and every finding is `executed`. Other non-invalid cases require review.

## Continuity anchor

The version-1 anchor pins:
- recovery sequence and hash at that sequence;
- trust sequence and hash at that sequence.

On later audits, the auditor checks the exact retained record at each anchored sequence. A shorter log, changed record at the retained sequence, or anchor ahead of the available log is reported as rollback/divergence. New records after the retained sequence are permitted.

Anchor updates are explicit and monotonic. Backward sequence movement, conflicting hashes at an unchanged sequence, malformed anchors, and source-log divergence are refused. A new anchor does not itself prove that an operator or storage administrator is trustworthy.

## Security boundaries

- The module does not mutate the Recovery Authority or Trust Authority.
- It does not execute signer suspension/revocation, authorize an operator, or replace a root key.
- It does not validate quorum signatures independently; it relies on each authority's `verify()` contract and checks the returned audit records for reconciliation.
- A caller-supplied clock determines whether an unexecuted proposal is expired. This is not trusted time.
- A separate store interface does not prove separate accounts, operators, devices, regions, or backup domains.
- There is no distributed locking or atomic transaction spanning the source logs and anchor store.
- A compromised administrator able to rewrite both source logs and the anchor may defeat this control unless the anchor is protected by an independently governed process.
- No private keys are read or stored by this module.

## Test coverage

`tests/persistence/sf001-recovery-audit-continuity.test.mjs` contains cases for missing/initial anchor, pending and expired approvals, matching execution, action mismatch, orphan events, out-of-band root replacement, invalid source logs, anchored truncation/divergence, malformed anchors, and backward anchor refusal. The tests are committed but have not yet been executed.

## Maturity and qualification

This is a design/implementation candidate. It is not a qualified continuity service, immutable archive, independent auditor, or production control until the tests run in a clean environment, anchor administration is independently reviewed, and operational procedures are tested.
