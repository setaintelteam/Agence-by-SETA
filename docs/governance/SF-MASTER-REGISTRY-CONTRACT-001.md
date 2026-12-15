# SF-MASTER-001 — Machine-readable task registry contract 1.0.0

**Schema:** [sf-master-task-registry/1.0.0](../../schemas/sf-master-task-registry/1.0.0.schema.json)  
**Synthetic fixture:** [registry-synthetic-1.0.0.json](../../examples/sf-master/registry-synthetic-1.0.0.json)  
**Validator:** [validate-sf-master-registry.mjs](../../scripts/validate-sf-master-registry.mjs)  
**Runtime helpers:** [sf-master-registry.mjs](../../src/governance/sf-master-registry.mjs)

## Identity

Canonical task IDs use the `sfmt-` namespace and are independent of GitHub issue numbers, commits, workflow run IDs, Make scenario IDs, and document names. The checked-in synthetic fixture is illustrative only; it is not an officially allocated production task ID. Production allocation remains blocked until legacy ID reconciliation is reviewed.

## Status and counting

The schema supports PROPOSED, REGISTERED, IMPLEMENTED, TESTED, REVIEWED, ACCEPTED, BLOCKED, DEFERRED and REJECTED. Lifecycle status totals are reported separately from the accepted total. The accepted total is nonzero only when the complete registry passes invariant reconciliation; every ACCEPTED record must have a valid receipt, task IDs and receipt IDs must be unique, dependencies and relation targets must resolve, and dependency cycles must be absent. This deliberately conservative rule prevents malformed or partially reconciled ledgers from publishing an accepted count. A duplicate record must be REJECTED and point to an existing canonical record. Accepted tasks may depend only on accepted tasks.

## Acceptance receipt

An ACCEPTED record must include implementation references, test evidence, review evidence and an acceptance receipt. The receipt binds task ID, revision, a SHA-256 digest of the task record excluding the receipt itself, the exact implementation/test evidence arrays, reviewer, review timestamp and ACCEPTED outcome.

The digest is a deterministic content-integrity binding, not a digital signature, identity proof, trusted timestamp, or substitute for independent review. Canonical JSON for the digest sorts object keys recursively, preserves array order, and uses JSON serialization for primitive values. Receipt immutability is a repository governance requirement; this local helper does not enforce Git history immutability.

## Registry invariants

The runtime helper checks duplicate task IDs, unresolved dependencies, dependency cycles, invalid self-relations, duplicate record disposition, receipt identity/revision/digest/evidence binding, and accepted-task dependency status. The schema validator separately enforces field shape, enums, bounds, and date-time formats.

## Validation

Run:

```sh
npm run validate:sf-master-registry
```

The command validates the schema and synthetic fixture, then runs focused Node tests. It is included in `npm run validate:all` and is also an explicit step in the Task Envelope Tests workflow.

## Limitations

- No official task IDs have been allocated by the synthetic fixture.
- No legacy inventory has been reconciled.
- No independent reviewer has accepted a real project task.
- The schema validator, focused registry tests, and aggregate `npm run validate:all` have passed in GitHub Actions on commit `9e835a5a96331d2b82f82e1c93916bb70cc231d7`; future changes still require fresh CI evidence.
- The current registry is a committed JSON data structure, not a transactional database or multi-writer ledger. The summary helper exposes `reconciliation_valid` and `reconciliation_errors`; `accepted` is zero whenever the registry is inconsistent, while `counts.ACCEPTED` remains a raw lifecycle-state total for diagnostic purposes.
