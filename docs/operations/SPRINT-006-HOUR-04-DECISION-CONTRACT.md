# Sprint 006 — Hour 04: Decision-Record Contract Alignment

Status: Evaluator guard, schema reason codes, and tests committed; validation execution pending.

## Changes

- Added a fail-closed live-mode branch to the pure capability evaluator. A request with mode live is denied with live_mode_blocked, even if the supplied in-memory grant set appears to match.
- Restricted evaluator mode input to simulation, test, or live.
- Extended the authorization decision-record schema reason-code enum to include the evaluator's concrete deny reasons.
- Added tests for live-mode denial with an otherwise matching live grant and unsupported mode rejection.

## Contract boundary

The decision-record schema continues to require execution_authorized=false. The evaluator returns uppercase decision values and a reason string; an eventual record adapter must map decision values to the schema's lowercase representation and populate provenance fields from trusted sources. This work does not create that adapter.

## Verification

Source, schema, and test changes are committed. No test or schema-validation pass is claimed; hosted Actions still fails before jobs are created.

## Remaining limits

The evaluator does not authenticate principals, verify signatures, obtain revocation data, persist a decision record, or dispatch work. Live mode is explicitly denied at this layer.
