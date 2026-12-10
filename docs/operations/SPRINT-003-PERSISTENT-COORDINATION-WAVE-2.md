# Sprint 003 — Persistent Coordination Wave 2

**Branch:** `sprint-003/persistent-coordination-wave-2`  
**Base:** current `main` at branch creation; unlike the earlier Wave 1 branch, this branch was created from current main.  
**Scope:** persistent task coordination, exact-version adapter contracts, and restart-safe idempotency decisions.

## Implemented

- `src/agence/adapter-contract.mjs`: immutable semantic-versioned adapter contracts and exact task/adapter/contract version registry.
- `schemas/adapter-contract/1.0.0.schema.json` plus `scripts/validate-adapter-contract-schema.mjs`: machine-readable contract and seven positive/negative validation cases; `npm run validate:all` now includes this validator.
- `src/agence/persistent-coordinator.mjs`: writes a persistent accepted event before dispatch and a terminal event after dispatch.
- Coordinator enforces `mode=test` and `authorization.decision=TEST_ONLY`, checks caller-supplied principal consistency, exact adapter version, contract version, supported mode, and contract metadata parity with the registered dispatcher adapter.
- Request fingerprints use canonical key ordering and SHA-256 to bind an idempotency key to the full task request and adapter versions.
- Terminal retries return the persisted result without invoking the adapter again.
- Same idempotency key with changed request content returns CONFLICT.
- An accepted event without a terminal event returns INDETERMINATE and is never automatically redispatched. This is a deliberate at-most-once recovery posture; it avoids duplicate execution at the cost of requiring manual reconciliation after interruption.
- If terminal persistence fails after dispatch, the response includes the dispatch result but marks the overall outcome INDETERMINATE. The accepted event remains the durable evidence; do not retry blindly.
- Wave 1 native modules and tests were carried forward onto a clean branch from current main.

## Event sequence

1. Validate the caller-supplied principal against the envelope actor (this is a consistency check, not authentication).
2. Resolve exact adapter and contract versions and compare the contract metadata to the dispatcher registry.
3. Append `agence.task.accepted` under a stable actor/idempotency key.
4. Dispatch through the existing simulation/test dispatcher.
5. Append `agence.task.terminal` containing the dispatcher result.
6. On repeat submission, return the terminal result if present; otherwise report an indeterminate accepted claim and require review.

## Guarantees and limits

- The ledger remains a local JSONL adapter scoped to one store instance and one cooperating Node.js process. It is not a distributed database or cross-process transaction coordinator.
- The coordinator does not create exactly-once execution. It implements persistent claim-before-dispatch and refuses automatic replay when outcome evidence is incomplete. This is an at-most-once dispatch policy with an explicit indeterminate state.
- Caller identity must originate from a trusted authentication boundary outside this module.
- Dispatcher callbacks are trusted application code and are not sandboxed. Their side effects are not independently verified.
- A crash after the accepted event but before dispatch may require manual review even if no adapter work occurred. A crash after dispatch but before terminal append may leave the real outcome uncertain.
- No live mode, production identity, external queue, Make activation, VM, or physical GPU allocation is enabled by this work.

## Tests committed

`tests/agence/persistent-coordinator.test.mjs` covers accepted/terminal event ordering, terminal replay without repeat dispatch, changed-payload conflict, incomplete accepted claims, terminal write failure, exact adapter and contract versions, principal mismatch, contract metadata parity, orphaned terminal-event rejection, and unknown outcomes on dispatcher exceptions, and rejection of simulation/APPROVED requests from the TEST_ONLY lane. The tests are committed but have not yet been executed in a successful CI run. A dedicated `.github/workflows/native-core-wave-2.yml` was added to run the complete schema and Node test suite on this branch.

## CI evidence

- Dedicated validation workflow `.github/workflows/native-core-wave-2.yml` is committed and scoped to this branch.
- Latest queried push run for commit `06287848646172aff2b657c9e9e6ba4c19cde381` returned run `48457640791`, `startup_failure`, workflow ID `447797433`; the returned run had no test job evidence. Combined commit status returned no status checks.
- The new dedicated workflow has not yet produced a separately observable successful run. Do not claim that schema validation or Node tests passed.

## Acceptance gates

- [ ] Execute the full Node test suite and adapter-contract schema validator in a working reproducible environment.
- [ ] Resolve GitHub Actions startup failure before claiming CI qualification.
- [ ] Add a real trusted identity adapter before treating principal IDs as authenticated.
- [ ] Qualify file-locking and crash recovery before multi-process or production use.
- [ ] Review and reconcile this branch against any newer main commits before merge.
