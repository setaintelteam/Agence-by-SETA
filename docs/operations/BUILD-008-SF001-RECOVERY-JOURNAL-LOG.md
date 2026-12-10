# Build 008 — SF-001 Recovery Journal and Transaction Integrity

**Sprint:** 007  
**Branch:** `sprint-007/sf001-recovery-journal`  
**Repository:** `setaintelteam/Agence-by-SETA`  
**Status:** Source, tests, and specifications committed; hosted CI evidence pending.

## Delivered
- File-backed JSONL recovery journal with canonical event encoding.
- Sequential records with SHA-256 previous-hash chaining.
- Strict validation of record shape, timestamps, event types, sequence, hash linkage, and final newline.
- Fail-closed behavior for truncated or tampered journals.
- Single-instance append serialization and file-handle sync.
- Transaction lifecycle reducer: prepared → committed/aborted.
- Recovery lifecycle reducer: started → completed/failed.
- Nine focused test cases covering empty journal, append/hash chain, concurrent calls through one instance, truncation, tampering, invalid payloads, lifecycle enforcement, and fail-closed append behavior.

## Explicit exclusions
No cross-process lock, database write-ahead logging, atomic coupling to database commits, signed provenance, key management, journal repair, compaction, physical crash test, or production durability claim.

## Verification
The nine test cases are committed but have not been run in a clean checkout or hosted CI in this build. Hosted CI must run `npm ci` and `npm run validate:all` on the supported Node.js matrix before the build is considered CI-verified.

## Next acceptance gates
- Cross-process lock with stale-lock recovery.
- Crash-safe journal checkpoint/compaction.
- Signed event authentication and key rotation.
- Database-native transaction and idempotent replay adapter.
- Fault-injection tests and measured RPO/RTO.
