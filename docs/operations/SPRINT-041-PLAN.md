# Sprint 041 — ATLAS Snapshot Integrity & Recovery

**Branch:** `sprint-041/atlas-snapshot-integrity-recovery`  
**Parent:** Sprint 040 ATLAS opt-in persistence and revision history, PR #103  
**Budget:** $0 new spend; no new paid infrastructure or runtime dependencies.  
**Execution posture:** local/test-only; no merge, deployment, release, remote exposure or task dispatch.

## Mission

Add a verifiable backup envelope and a guarded restore operation to the existing opt-in local ATLAS project store. Qualify the behavior with deterministic integrity and failure-injection tests, and document an operator-controlled backup/recovery rehearsal.

## Work packages

1. Define a versioned backup envelope separate from the live store format.
2. Compute SHA-256 over the canonical serialized snapshot; verify the digest before restore.
3. Reject malformed envelopes, unsupported versions, unknown fields, invalid snapshots, size violations and checksum mismatches.
4. Restore only through the existing validated, temporary-file-and-rename commit path.
5. Prove a failed restore does not replace the last committed destination.
6. Inject temporary-file open, partial-write, close and rename failures; verify old snapshot preservation and temporary-file cleanup.
7. Document offline copy, verification, restore rehearsal and rollback precautions.
8. Update architecture gates, documentation checklist and CI path filters.
9. Run focused store tests, ATLAS validation, complete repository tests and exact-head hosted CI.

## Acceptance criteria

- [ ] Backup envelope has a distinct format/version and a 64-character lowercase SHA-256 digest.
- [ ] Digest covers the canonical serialized snapshot and is checked before any write.
- [ ] Invalid, altered, oversized or unsupported backups are rejected with stable error codes.
- [ ] Restore passes the snapshot through existing strict validation and bounded atomic replacement.
- [ ] Failed restore preserves the previous destination byte-for-byte and removes the temporary file where cleanup is possible.
- [ ] Open, partial-write, close and rename failure injection preserves the prior committed snapshot.
- [ ] Existing live-store format remains version 1; no implicit migration or default behavior change.
- [ ] Backup/recovery runbook explains unencrypted data handling, separate storage, pre-restore copy and a restore rehearsal.
- [ ] Node.js 20 and 22 CI and the full repository test suite pass on the final exact PR head.

## Security and reliability boundaries

A SHA-256 checksum detects accidental corruption or uncoordinated content changes; it does not authenticate the backup author or protect against an attacker who can rewrite both data and checksum. There is no signature, HMAC, encryption, key management, backup scheduler, remote backup target, retention service, fsync, power-loss guarantee, cross-process lock, database transaction, SF-001 durability, or production recovery SLA.

The operator must store backups separately from the live file, protect them as unencrypted project data, and preserve the current destination before restoring. The restore method intentionally replaces the destination only after validation and checksum verification.

## Explicit exclusions

No HTTP mutation route, browser backup controls, hosted storage, multi-user authorization, tenant isolation, remote file transfer, automated scheduled backups, production activation, merge, tag, release or deployment.
