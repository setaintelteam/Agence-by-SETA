# Build 009 — SF-001 Cross-Instance Locking and Checkpoint Reconciliation

**Sprint:** 008  
**Branch:** `sprint-008/sf001-locking-reconciliation`

## Delivered
- Atomic directory-lock reference for independent journal instances.
- Bounded lock wait, ownership-checked release, and explicit stale-lock diagnostics.
- Verified journal checkpoint reconciliation by event count and head hash.
- Three new tests for instance contention, lock timeout without lock theft, and checkpoint reconciliation.
- Updated technical specification, documentation index, checklist, and CI branch trigger.

## Qualification limits
No automatic stale-lock cleanup, lease/fencing protocol, distributed filesystem certification, child-process kill test, database transaction coupling, signed checkpoint provenance, or production durability claim. Hosted CI evidence remains pending.
