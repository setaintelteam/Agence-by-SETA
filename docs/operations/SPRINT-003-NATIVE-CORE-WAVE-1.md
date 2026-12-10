# Sprint 003 — Native Core Wave 1

**Branch:** sprint-003/native-core-wave-1  
**Implementation posture:** source and tests committed; execution evidence pending.  
**Scope:** native core, local SF-001 ledger candidate, domain adapter simulations, and TRINE JavaScript reference arithmetic.

## Delivered source

### Agence Core
- In-memory task dispatcher with task-envelope validation and lifecycle transitions.
- Explicit adapter registry and fail-closed capability/mode policy.
- Process-local idempotency and in-flight duplicate coalescing.
- SF-MOD-001 command intake that records pending approval only.

### SF-001
- Local append-only JSONL adapter.
- SHA-256 chain covers sequence, timestamp, idempotency key, previous hash, and record payload.
- Full-chain verification, duplicate-key rejection, restart-read support, malformed-record rejection, and truncated-final-line rejection.
- Same-store-instance write serialization and file-handle sync.

### Native domain adapters
- SREEK OS desktop-session admission and resource-capacity simulation.
- Pure desktop-session webhook response contract; not a network listener.
- Approval test intake restricted to TEST_ONLY + test_mode=true; never grants authorization.
- SREEK CHAT request normalization; no LLM/provider call.
- FVGPU request validation; no device reservation or physical GPU execution.

### TRINE reference arithmetic
- Balanced-ternary encode/decode and signed 27-trit bounds.
- Trit full-adder truth table and word arithmetic.
- Configurable TAM register file.
- Three-trit ADD/SUB/NEG/CMP reference unit.
- Public export module.

## Tests committed

- Dispatcher lifecycle, capability, identity-claim consistency, mode rejection, idempotency, and adapter failure tests.
- Command intake and SF-001 ledger integration tests.
- Ledger append, duplicate, same-instance concurrency, tamper, restart, truncated-line, metadata-integrity, and malformed-record tests.
- Desktop-session, webhook mapping, approval-intake, FVGPU, and SREEK CHAT adapter tests.
- TRINE arithmetic, TAM bounds, register-file, ALU truth-table, and three-trit exhaustive reference tests.

The test files are committed but have not been run in a successful hosted workflow. No L4 test maturity is claimed.

## Integrity correction during implementation

Review found that the initial ledger event hash did not include the timestamp or idempotency key. The implementation was corrected so the hash covers all unsigned event fields, and chain verification rejects duplicate idempotency keys. A dedicated regression test alters the key and expects verification to fail.

## Explicit limits

- The dispatcher is in-memory, not a durable queue or production control plane.
- authenticatedPrincipalId must be supplied by a trusted caller boundary; the dispatcher does not authenticate the caller itself.
- Adapter callbacks are trusted JavaScript and are not sandboxed. The result explicitly marks side effects as not independently verified.
- Dispatcher idempotency is process-local and non-durable.
- SF-001 is local-filesystem/single-cooperating-process only. Hash chaining is tamper-evident, not tamper-proof. No distributed lock, replication, encryption, backup/restore, retention, or disaster recovery is supplied.
- Desktop sessions are admission/capacity simulations only; no VM, renderer, persistent session, reservation, or physical compute is created.
- FVGPU validates simulation requests only; no physical GPU allocation or 120 FPS performance claim.
- Approval intake never grants approval; SREEK CHAT does not invoke an LLM.
- JavaScript arithmetic is a reference kernel, not a TRINE compiler or TAM runtime. TRIKA implementation is not claimed. The separate Haskell TRINE package remains a separate uncompiled workstream.
- No Make scenarios were changed or activated.

## Branch and CI status

- Branch was created from main at the time of branch creation.
- Latest observed comparison before this report: 28 commits ahead and 7 behind main; main advanced during the build. Reconcile file-by-file against current main before any merge.
- Latest queried workflow run for this branch's earlier commit was run 48455923200, startup_failure, associated with stale workflow ID 447797433; no test jobs ran.
- No local Node runtime was available through this GitHub-only workflow, and no passing hosted test result is claimed.
- Pull request not opened; previous GitHub PR/issue creation attempt was blocked by account email verification.

## Acceptance gates still open

- [ ] Reconcile branch against latest main without overwriting concurrent work.
- [ ] Obtain a working hosted CI run and green full test suite.
- [ ] Review dispatcher trust boundary and adapter side-effect assumptions.
- [ ] Extend SF-001 qualification to explicit write-failure and recovery/backup testing before any stronger persistence claims.
- [ ] Review adapter parity against the current Make scenario configuration before any migration or retirement.
- [ ] Keep TRINE and TRIKA language/runtime claims aligned with separately verified implementations.
