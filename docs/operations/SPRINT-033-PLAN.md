# Sprint 033 — Local Checkpoint Lock Adapter and Process-Contention Qualification

**Status:** Implementation submitted; syntax correction committed; hosted revalidation pending  
**Branch:** `sprint-033/local-checkpoint-lock-adapter`  
**Base:** `sprint-032/checkpoint-ownership-protocol`  
**Tracking:** [Issue #78](https://github.com/setaintelteam/Agence-by-SETA/issues/78)

## Objective

Implement and qualify a local-filesystem-only lock adapter using atomic exclusive directory creation, private owner tokens, owner-verified release and isolated child-process tests.

## Deliverables

1. Node.js local adapter using non-recursive `mkdir` for exclusive acquisition.
2. Exclusive owner metadata file with cryptographically random UUID token.
3. Read-only inspect path; malformed/missing/unreadable metadata remains held and non-reclaimable.
4. Token-checked release that removes only owner metadata and uses non-recursive `rmdir`.
5. Tests for acquisition, in-process contention, child-process contention, token mismatch, release, malformed/missing metadata, child exit while holding, unexpected files and missing parent.
6. Adapter-specific command integrated into `npm run validate:all`.
7. Architecture, ownership protocol, fault matrix, checklist, plan/log and PR workflow updates.

## Acceptance

Hosted Node.js 22 clean lockfile install and `npm run validate:all` pass on the exact final PR head. Tests use only unique temporary directories and cleanup only those test roots.

## Non-goals

No production checkpoint-writer integration, automatic stale recovery, PID liveness, TTL, heartbeat, cleanup utility, distributed/NFS/SMB/multi-host lock, fsync, power-loss durability, backup/restore, SF-001 guarantee, deployment or merge.

## Safety and effort

TEST_ONLY; local filesystem tests only; $0 new spending. The parent directory must already exist and be trusted. No recursive lock deletion. No fabricated elapsed hours; 40-hour cumulative baseline remains unknown.
