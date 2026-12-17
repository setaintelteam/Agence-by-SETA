# Persistent Task Execution and Recovery 001

**Status:** Sprint 010 local implementation candidate; hosted verification required.  
**Posture:** offline, single-process, local filesystem, test-only. No new service or paid infrastructure.

## Checkpoint model

The local checkpoint adapter stores a versioned JSON envelope containing:
- a canonical SHA-256 digest of the complete task graph;
- completed successful task records;
- idempotency keys, request fingerprints and replay results;
- a SHA-256 digest over the checkpoint payload.

The adapter writes a temporary file in the same directory, opens it exclusively with owner-only permissions (0600), writes the complete buffer (handling short writes), closes it, and renames it over the checkpoint. The file-operation boundary is injectable for deterministic create, partial-write, close and rename failure tests. A checkpoint is rejected if its checksum is invalid, it is not a regular file, exceeds 8 MiB, or belongs to a different graph. Each completed task is checkpointed before the scheduler advances.

This is a single-writer local file store, not a database, replicated ledger, backup, or crash-proof distributed transaction. Filesystem durability semantics vary by platform. Protect the containing directory and do not share it between untrusted users.

## Recovery and idempotency

On restart, completed records and idempotency entries are reloaded. Completed successful tasks are not evaluated again; pending tasks resume in deterministic dependency order. A changed graph is rejected rather than silently reusing stale results. A replay mismatch halts the graph and is not checkpointed as a successful completion.

## Retry policy

The scheduler accepts one to three attempts. It retries only explicitly allowlisted transient error codes: TRANSIENT_EXECUTION_ERROR and WORKER_UNAVAILABLE. Validation failures, resource-limit failures, invalid graphs, integrity failures and replay mismatches are not retried. The current local worksheet evaluator does not itself emit these transient codes; the retry seam is for future certified adapters. Retries are bounded and sequential, with no backoff or remote worker.

## Limits and safety

- Local filesystem only; no database, network queue, tenant isolation, locking across processes, remote workers or production dispatch.
- Same-directory rename is used as an atomic-replacement strategy where supported by the filesystem; no fsync-based power-loss guarantee is claimed. The interrupted-write test injects an exception and is not an actual process termination.
- Checkpoint SHA-256 detects accidental/tampered content changes only when the attacker cannot rewrite both payload and digest. It does not authenticate authorship.
- No hard execution timeout. The existing synchronous evaluator remains non-preemptive.
- Checkpoint files may contain task inputs and outputs. Do not store personal, clinical, credential or confidential data.
- No automatic peptide dosing, synthesis, administration or clinical decisions. Longevity/cancer/protein research remains synthetic or independently validated research, not clinical evidence.

## Verification

Run `npm run validate:task-graph`, `npm test`, and `npm run validate:all` from a clean Node.js 20+ checkout. Hosted CI results must be recorded against the exact commit before claiming verification.
