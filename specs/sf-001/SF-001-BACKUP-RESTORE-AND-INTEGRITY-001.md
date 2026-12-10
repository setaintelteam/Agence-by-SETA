# SF-001 Backup, Restore, and Integrity Audit — 001

**Status:** L2 contract plus L3 backup-manifest reference validator; no durable backend is certified.  
**Build:** SPRINT-005 / SF-001 Build 006  
**Scope:** backup inventory, artifact verification, restore preflight, and operator audit evidence.

## 1. Contract boundary

This build adds a deterministic backup manifest and a side-effect-free restore-plan validator. It does not copy database files, take a live checkpoint, write to a restore target, or provide a storage adapter. Those operations must be implemented by a named backend and qualified separately.

A backup bundle is an immutable set of artifacts plus one manifest. The manifest records:
- unique backup identifier and canonical UTC creation timestamp;
- source database identity and engine/version;
- absolute checkpoint sequence in decimal and balanced ternary;
- checkpoint ledger-head SHA-256;
- every artifact's safe relative path, byte count, and SHA-256 digest;
- a SHA-256 checksum over canonical manifest JSON.

Artifact paths are POSIX-relative, unique, and cannot contain traversal segments, absolute prefixes, drive prefixes, backslashes, or NUL bytes. Artifact inventory is sorted before checksumming.

## 2. Reference API

Source: src/sf-001/backup-manifest.mjs  
Tests: tests/sf-001/backup-manifest.test.mjs

- canonicalJson(value) deterministically sorts object keys and preserves array order. It rejects cycles, sparse arrays, non-finite numbers, and non-JSON values.
- encodeBalancedTernary(sequence) encodes non-negative integer checkpoint sequence values using -, 0, +.
- createBackupManifest(input) validates and creates the checksummed manifest.
- verifyBackupManifest(manifest) validates the schema, sequence/trit agreement, paths, and manifest checksum.
- verifyBackupBundle(manifest, readArtifact) reads every manifest-listed artifact through a caller-supplied byte reader and checks exact byte count and digest. It performs no writes. The reader must be backed by an immutable inventory; this function does not enumerate storage independently and cannot detect unlisted extra files.
- createRestorePlan(...) validates target identity and restore mode, then returns a plan only. It does not execute the restore. The plan explicitly reports that artifact-byte verification is still required.

## 3. Restore safety

Two modes are defined.

### New target
- target must not already exist;
- target database identity must differ from the backup source;
- no destructive overwrite is permitted.

### Replace existing target
- target must exist;
- target database identity must match the backup source;
- caller must explicitly set allowOverwrite=true;
- the plan is marked destructive and requires operator approval.

Before any backend restore is implemented, the operator workflow must:
1. identify the source database and target database independently;
2. verify manifest checksum and exact format version;
3. verify every manifest-listed artifact byte count and digest;
4. independently enumerate the artifact store and reject missing or unlisted files;
5. check checkpoint sequence and ledger head against backend-native evidence;
6. produce a dry-run restore plan;
7. require a separate approval for destructive replacement;
8. restore into an isolated target first;
9. run backend-native ledger, record-count, index, and application-level checks;
10. compare restored state with the backup inventory;
11. record the operator, approver, timestamps, target, result, and evidence references.

Never restore over the only known-good copy. Preserve the pre-restore target state or an independently verified backup before replacement.

## 4. Integrity audit record

Every drill report must include:
- audit ID, backup ID, source database ID, and target database ID;
- manifest format and checksum;
- checkpoint sequence, balanced-ternary sequence, and ledger head;
- artifact inventory with byte counts and digests;
- tool/runtime versions and commands used;
- expected and observed record counts;
- index verification result, ledger verification result, and application-level checks;
- restore mode, approval reference, operator, and timestamps;
- pass/fail per check, deviations, rollback outcome, and evidence links.

A manifest checksum detects accidental or unsophisticated modification but is not a signature, authenticated provenance, encryption, or proof that the backup was produced by a trusted database. For adversarial integrity, add signed manifests using a separately managed trust root and verify key rotation/revocation before qualification.

## 5. Qualification matrix

| ID | Drill | Required evidence | Pass condition |
|---|---|---|---|
| SFQ-BR-001 | Manifest round trip | Canonical manifest and checksum | Re-created manifest verifies byte-for-byte |
| SFQ-BR-002 | Artifact inventory | Artifact paths, lengths, SHA-256, independent store listing | All listed artifacts match; missing or unlisted artifacts are rejected by the backend inventory check |
| SFQ-BR-003 | Tamper detection | Modified manifest/artifact | Verification rejects changes |
| SFQ-BR-004 | Path safety | Absolute/traversal/duplicate paths | Unsafe paths rejected before I/O |
| SFQ-BR-005 | New-target dry run | Target identity and restore plan | Non-destructive plan only |
| SFQ-BR-006 | Replacement gate | Existing target and approval | No replacement plan without explicit approval |
| SFQ-BR-007 | Isolated restore | Backend logs and restored snapshot | Restored records and indexes validate |
| SFQ-BR-008 | Interrupted restore | Fault point and recovery log | Target is valid or clearly quarantined; no false success |
| SFQ-BR-009 | Repeated restore | Two independent restore drills | Same backup yields equivalent logical state |
| SFQ-BR-010 | Recovery-point evidence | Source checkpoint and backup timestamps | Actual recovery point is measured, not inferred |
| SFQ-BR-011 | Recovery-time evidence | Start/end timestamps and workload | Actual recovery time is measured and reported |
| SFQ-BR-012 | Retention and disposal | Policy and deletion audit | Retention and deletion are independently verified |

## 6. Required backend-specific decisions

Before operational backup/restore can be claimed, select and document:
- a supported backend and version;
- snapshot consistency mechanism and write-quiescence requirements;
- artifact storage location, access model, encryption, and retention;
- backup cadence and recovery-point objective;
- restore target isolation and recovery-time objective;
- atomic cutover/rollback strategy;
- key management and signed-manifest policy;
- multi-process/multi-host coordination if applicable.

No backend, cloud, paid service, or physical storage is selected by this document.

## 7. Status language

Permitted: “SF-001 backup manifest validation and restore preflight are implemented as a reference layer; backend backup/restore remains unimplemented and unqualified.”

Not permitted: “SF-001 is backed up,” “restore is production-ready,” “disaster recovery is proven,” or “backup authenticity is guaranteed” without named-backend evidence.
