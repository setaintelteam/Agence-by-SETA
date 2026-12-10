# Sprint 006 — Hour 03: Grant Lifecycle Boundary Semantics

Status: Test cases committed; execution evidence pending.

## Contract made explicit

- A grant is valid at its valid_from instant (inclusive).
- A grant is invalid at its expires_at instant (exclusive).
- Expired deny grants do not override a currently valid allow grant.
- Revoked deny grants do not override a currently valid allow grant.
- An active, in-window deny grant still overrides an allow grant, as covered by the existing policy test.

## Implementation impact

No policy algorithm change was required in this workstream. The evaluator already applies inclusive-start/exclusive-end time checks and ignores expired or revoked grants. This work adds tests that pin those semantics against future regressions.

## Verification

Four new test cases were committed. They have not been run because hosted GitHub Actions startup is still failing before job creation. No pass claim is made.
