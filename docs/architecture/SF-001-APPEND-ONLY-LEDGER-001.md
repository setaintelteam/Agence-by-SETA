# SF-001 Append-Only Integrity Ledger 001

**Status:** L2 implementation; storage backend and production qualification are not complete.  
**Branch:** `sprint-004/active-execution`  
**Modules:** `src/persistence/sf001-ledger.mjs`, `src/persistence/adapters/sf001-ledger-store.mjs`, `src/persistence/sf001-checkpoint.mjs`, `src/persistence/sf001-signed-checkpoint.mjs`, `src/persistence/sf001-trust-authority.mjs`

## 1. Purpose

Define a storage-agnostic append-only event ledger for the SF-001 arithmetic database foundation. The module provides deterministic record hashing, sequence continuity, previous-record linkage, event-ID idempotency, verification, and integrity-checked export/import.

This is a ledger core, not a database service, distributed consensus protocol, accounting system, or production persistence selection.

## 2. Store contract

The caller injects a store implementing:

- `readEntries()` — return the ordered ledger entries.
- `appendEntry(entry)` — atomically append exactly one entry or fail without partial insertion.

The ledger serializes operations within one JavaScript instance. The filesystem bridge uses a dedicated log namespace and an atomic adapter-side append that checks sequence and previous hash inside the namespace write queue. Concurrent writers through separate ledger instances sharing the same namespace do not silently overwrite: a stale append is rejected and must be retried by the caller. The guarantee is limited to one namespace adapter instance in one process. Multiple adapter instances, processes, or hosts are not coordinated. A production store requires its own locking/transaction and durability qualification.

## 3. Record format

Each record contains:

- `format`, `version`;
- contiguous one-based `sequence`;
- unique `event_id`;
- UTC ISO-8601 `recorded_at`;
- `previous_hash` (64 zeroes for the genesis record);
- JSON-compatible `payload`;
- `hash` (SHA-256 over canonical JSON of all record fields except `hash`).

Object keys are recursively sorted before hashing. Non-finite numbers, undefined values, circular references, non-plain objects, and non-JSON payload values are rejected. Negative zero is normalized to zero.

## 4. Append and replay rules

- A new event ID appends the next sequence and links to the previous hash.
- Replaying an existing event ID with the same canonical payload returns `duplicate` and does not append.
- Reusing an event ID with a different payload fails.
- Verification checks record shape, sequence, unique event IDs, previous-hash linkage, and each SHA-256 digest.
- Export includes all entries, count, head hash, and a bundle checksum.
- Import validates the bundle checksum and complete chain before writing; import requires an empty target ledger. Stores that implement `appendEntries()` receive the validated batch in one atomic write. Generic stores exposing only `appendEntry()` use a sequential fallback, which is validated before writing but is not all-or-nothing if a later storage write fails.

## 5. Filesystem store bridge and independent checkpoints

`createFilesystemSf001LedgerStore()` adapts the filesystem namespace's append-only log operations to the ledger store contract. The adapter persists logs separately from ordinary key/value data and exposes only append/read operations through this bridge. The filesystem adapter itself still supports generic state restore and cleanup; this is not tamper-proof immutability against a privileged local operator.

`createSf001IntegrityCheckpoint()` records `{sequence, head_hash}` through an injected checkpoint store. The checkpoint store must be separately administered and retained from the ledger store. Checkpoint creation first requires a successful full-chain ledger verification. Checkpoint verification also verifies the entire current ledger before comparing the anchored sequence/hash, returning `ledger_invalid` if any current record fails chain verification. After a healthy chain is established, verification detects truncation or replacement that no longer contains the anchored hash at the anchored sequence. The unsigned checkpoint helper cannot prove that two stores are operationally independent or prevent checkpoint-store rollback. `src/persistence/sf001-signed-checkpoint.mjs` adds a separate Ed25519 envelope and `createSf001SignedCheckpointService()` for end-to-end ledger integration. The service verifies the full ledger before signing, persists signed envelopes through the injected checkpoint store, verifies the signature before checking the anchored ledger head, and enforces monotonic sequence movement. The key resolver returns a public key plus lifecycle status: `active` keys may sign and verify; `retired` keys remain valid for historical verification; `revoked` keys are rejected. Rotation is performed by deploying a new signing key while retaining the old public key as retired, then recording the next checkpoint with the new key. `src/persistence/sf001-trust-authority.mjs` adds an append-only trust registry whose records are signed by an externally pinned Ed25519 root authority key and linked by a SHA-256 audit chain. It records key registration, purpose-specific signer authorization/withdrawal, retirement, and revocation. Key IDs cannot be registered twice. Retired keys retain historical signature verification but lose signing authorization; revoked keys lose both. `createSf001GovernedCheckpointService()` connects this registry to checkpoint signing and requires explicit authorization for `sf001.checkpoint.sign`. The root authority private key, its public-key pin, registry storage independence, multi-party governance, secure key custody, and recovery remain external responsibilities.

## 6. Test coverage added

`tests/persistence/sf001-ledger.test.mjs` currently contains eleven test cases covering:

1. Sequential hash-chain creation and head verification.
2. Canonical key-order idempotency.
3. Conflicting event-ID rejection.
4. Concurrent appends serialized within one instance.
5. Rejection of non-JSON payload values.
6. Detection of modified entries.
7. Export and import round-trip.
8. Tampered export rejection before writes.
9. Empty-target import requirement.
10. Rejection of unexpected entry fields.
11. Detection of a duplicate event ID even when the duplicate record is correctly hash-linked.

The tests are committed; execution results must be recorded separately after a real test run.

Additional committed integration coverage:
- `tests/persistence/sf001-ledger-store.test.mjs`: namespace reopen, replay idempotency, stale-head rejection under concurrent ledger instances, and log isolation.
- `tests/persistence/sf001-checkpoint.test.mjs`: checkpoint write/verify, truncation detection, monotonic checkpoint enforcement, missing-checkpoint reporting, malformed-checkpoint rejection, and full-chain corruption detection.
- `tests/persistence/sf001-signed-checkpoint.test.mjs`: Ed25519 sign/verify, tamper detection, unknown-key handling, malformed-envelope rejection, canonical Base64 enforcement, key-input validation, end-to-end ledger integration, retired-key verification, key rotation, revoked-key rejection, and refusal to sign a corrupted ledger.
- `tests/persistence/sf001-trust-authority.test.mjs`: registry registration and purpose authorization, authorization withdrawal, retirement, revocation, duplicate/unknown key rejection, audit-chain tamper detection, and governed checkpoint signing.

These tests are not yet executed; no pass claim is made.

## 7. Security and evidence limits

- SHA-256 chaining detects accidental or partial modification when a trusted head hash is retained independently.
- This unkeyed hash chain does **not** authenticate the writer or prevent a privileged attacker from rewriting the entire ledger and recomputing every hash.
- Ed25519 checkpoint signing and a signed append-only trust registry are implemented. The registry still depends on an externally pinned root authority key and injected atomic store; it does not provide root-key custody, quorum approval, independent administration, trusted timestamps, external anchoring, consensus, encryption-at-rest, or multi-process/multi-host conflict resolution.
- A store adapter must enforce append-only access and atomic append. The ledger module alone cannot enforce storage immutability.
- No power-loss, host-restart, backup, or production durability claim follows from these tests. Atomic batch append is scoped to the single filesystem namespace instance and does not extend to multiple processes or hosts.
- Financial values should use integer minor units or an explicitly specified decimal representation; binary floating-point amounts must not be treated as authoritative money.

## 8. Acceptance boundary

The ledger core is an L2 implementation candidate once its tests execute successfully in a clean checkout. SF-001 remains unqualified until a named store passes the full persistence qualification matrix and security controls are independently reviewed.


## 9. Trust authority event contract

The trust authority uses format `SF-001-TRUST-AUTHORITY-001`, version 1. Each event binds a contiguous sequence, unique event ID, UTC timestamp, action, key ID, root authority key ID, previous hash, and an Ed25519 authority signature. SHA-256 covers the canonical event body plus its authority signature. Supported events are `key_registered`, `signer_authorized`, `signer_unauthorized`, `key_retired`, and `key_revoked`. Signer authorization is purpose-scoped; the checkpoint service requires `sf001.checkpoint.sign`. A retired key may verify historical checkpoint signatures but cannot sign new checkpoints. A revoked key is not accepted for signature verification. The registry's injected store must provide atomic append; this implementation serializes writes only within one JavaScript instance and does not provide quorum or distributed consensus. The root authority's public key must be pinned through a trusted out-of-band process.


## 10. Recovery authority policy

`src/persistence/sf001-recovery-authority.mjs` implements `SF-001-RECOVERY-AUTHORITY-001`, an application-layer approval policy for high-impact recovery proposals. Each proposal binds a unique ID, constrained action (`suspend_signer`, `revoke_signer`, or `replace_root_authority`), target ID, reason, issue time, and expiry. Distinct Ed25519 approvers sign the domain-separated canonical proposal; the configured quorum (minimum 2) must be met before the decision is `authorized`. Future-issued, expired, and below-quorum proposals are recorded as denied; the validity window is enforced at evaluation time. Proposal replay, duplicate approvers, unknown approvers, invalid signatures, and audit tampering are rejected.

The recovery authority writes decisions to an injected append-only store using a SHA-256 sequence chain and verifies the embedded approvals when reading the audit log. The store must provide atomic append; the hash chain is not a substitute for an independently retained checkpoint or authenticated storage. The policy is application-layer multisignature, **not** cryptographic threshold signing. It produces an authorization decision only: it does not suspend/revoke a trust-registry key, replace a root key, rotate trust anchors, or execute a recovery action. A separate trusted operator must validate the decision and perform the corresponding trust-authority change through a controlled procedure. Root compromise/loss requires out-of-band recovery-anchor custody and pinning; the same compromised or lost root cannot authorize its own recovery.

`tests/persistence/sf001-recovery-authority.test.mjs` covers quorum approval, below-quorum denial, duplicate/replayed proposal rejection, invalid signatures, expiry, and audit tampering. Tests are committed but not yet executed.


## 11. Recovery execution bridge

`src/persistence/sf001-recovery-execution-bridge.mjs` implements `SF-001-RECOVERY-EXECUTION-BRIDGE-001`. It verifies the recovery decision log, requires an `authorized` quorum decision, checks the proposal validity window again at execution time, and requires a separate operator callback to return the literal boolean `true` before applying a signer change. The Trust Authority's root-signed audit event is the execution record; deterministic event IDs allow a retry to reconcile an already-committed action without repeating it.

Supported operations:
- `suspend_signer`: withdraws only `sf001.checkpoint.sign` authorization. It does not disable other purposes or revoke the key.
- `revoke_signer`: revokes the target key for all Trust Authority verification/signing uses.
- `replace_root_authority`: returns `out_of_band_required` and never invokes the operator callback or mutates the registry.

Missing, denied, expired, or tampered recovery decisions do not mutate the Trust Authority. The bridge serializes calls within one instance only; it does not provide cross-process coordination or an atomic transaction spanning the recovery and trust stores. The operator callback must be backed by a real authenticated approval channel in deployment; a test callback is not an identity system. The bridge does not hold private keys or activate itself in production.

`tests/persistence/sf001-recovery-execution-bridge.test.mjs` covers suspension, revocation, operator denial, out-of-band root handling, missing/expired decisions, and deterministic retry reconciliation. Tests are committed but not yet executed.


## 12. Recovery audit and continuity authority

`src/persistence/sf001-recovery-audit-continuity.mjs` implements `SF-001-RECOVERY-AUDIT-CONTINUITY-001`. It verifies the Recovery Authority and Trust Authority audit logs, reconciles approved recovery proposals against deterministic Trust Authority event IDs, and reports pending, expired-unexecuted, mismatched, orphaned, executed, and out-of-band-required cases. Root-authority replacement remains outside the in-band execution path.

The auditor accepts a separately administered continuity anchor store that pins the recovery and trust log sequence/hash heads. It detects truncation or divergence at the retained sequence and refuses malformed or backward anchor updates. Reading an audit is read-only; writing an anchor requires the explicit `recordAnchor()` call.

The anchor store's operational independence is not provable by this module. It does not independently re-verify approver signatures beyond the source authority's `verify()` contract, does not provide trusted time, and does not prevent a privileged operator who can rewrite both logs and the anchor. It is not a production continuity service until clean-checkout tests, anchor administration, and recovery procedures are independently validated.

See [SF-001 Recovery Audit & Continuity Authority 001](SF-001-RECOVERY-AUDIT-CONTINUITY-001.md) and [Sprint 005 plan](../operations/SPRINT-005-PLAN.md).
