# AAPCO Offline-First Continuity Architecture

- **Identifier:** AAPCO-ARCH-001
- **Version:** 0.1.0
- **Status:** Proposed architecture
- **Maturity:** L2 target; current document itself is L1
- **Scope:** Documentation and future engineering requirements

## 1. Objective

Define a practical architecture for preserving essential AAPCO documentation and Agence by SETA model state across shutdowns, network loss, device changes, and service outages.

The architecture distinguishes **persistent existence** (identity, files, parameters, records, configuration, and recoverable state) from **active execution** (a running process consuming compute resources). A stopped process is not executing; its previously saved state may nevertheless be recoverable.

## 2. Operating modes

1. **Local standalone:** Core documentation and approved local software operate without internet.
2. **Local-network:** Authorized devices exchange data over a private network without requiring public internet.
3. **Connected:** Optional external synchronization, remote backup, or knowledge retrieval is available.
4. **Dormant:** No runtime is active; verified state and recovery instructions remain stored.
5. **Restoration:** A supported runtime verifies and restores a compatible checkpoint.

These modes describe software and infrastructure behavior, not a claim of consciousness or existence independent of computation.

## 3. Logical components

- **Identity manifest:** Stable model/project identifier, version, provenance, and compatibility metadata.
- **Artifact store:** Model weights, tokenizer/encoder assets where applicable, runtime packages, documentation, and configuration.
- **Memory store:** Explicitly scoped and access-controlled persistent records.
- **Checkpoint manager:** Creates versioned snapshots with schema version, parent reference, timestamp, and integrity digest.
- **Event ledger:** Append-only record of approved state transitions and recovery actions; tamper evidence requires a separately qualified signing and storage design.
- **Recovery verifier:** Checks integrity, compatibility, required artifacts, and migration steps before loading.
- **Local runtime:** Executes only within available hardware and bounded resource limits.
- **Synchronization adapter:** Optional transfer between authorized devices; conflicts must be detected, not silently overwritten.

## 4. Continuity Capsule (CC-001) concept

A Continuity Capsule is a portable, versioned manifest plus references or bundled artifacts sufficient to reconstruct an explicitly defined model state.

Minimum manifest fields:
- capsule format version;
- project and model identifiers;
- model/runtime version;
- checkpoint identifier and parent identifier;
- artifact inventory with byte size and cryptographic digest;
- memory and ledger scope;
- hardware/software compatibility requirements;
- creation metadata;
- integrity verification method;
- recovery and migration instructions.

Secrets, credentials, private keys, and unnecessary personal data must not be embedded in a capsule. Encryption and key management require a separately reviewed design.

A capsule is not necessarily a full copy of a model. External artifact references must be resolved and verified before restoration can be declared complete.

## 5. Recovery lifecycle

1. Stop or quiesce the runtime where possible.
2. Create a consistent checkpoint using an application-defined snapshot boundary.
3. Inventory all required artifacts and compute integrity digests.
4. Store the capsule and at least one independent backup.
5. On restoration, verify capsule signature or integrity metadata and every required artifact.
6. Check runtime and schema compatibility.
7. Apply only documented, deterministic migrations.
8. Restore into an isolated local environment.
9. Run health checks and compare restored state against the checkpoint manifest.
10. Record success or failure in the event ledger.

A matching digest demonstrates byte-level integrity against the recorded digest; it does not prove that the original data was correct or that the model behaves identically on different hardware.

## 6. Offline-first requirements

- Documentation must be readable from a local checkout.
- Git history must be exportable as a Git bundle and independently backed up.
- Core runtime packages and dependencies must have a documented offline acquisition path.
- Local inference must not silently call remote services.
- Connected synchronization must be optional and clearly indicated.
- Backup restoration must be tested, not merely assumed.
- Offline functionality must list hardware, storage, and dependency prerequisites.

## 7. Failure handling

| Failure | Required response |
|---|---|
| Internet unavailable | Continue only locally supported functions; queue optional sync |
| Cloud service unavailable | Use local artifacts and backups |
| Device shutdown | Restore from last verified checkpoint |
| Device loss | Restore from an independent backup on compatible hardware |
| Repository unavailable | Use verified local Git mirror or bundle |
| Artifact digest mismatch | Quarantine artifact; do not load it |
| Incompatible runtime | Stop and require a reviewed migration |
| Conflicting device updates | Preserve both versions and require reconciliation |

## 8. Security and safety

Use least privilege, encryption at rest and in transit where supported, signed release artifacts, key separation, explicit consent for personal data, and auditable restoration. A local network is not inherently trusted. No automatic synchronization may overwrite a newer or conflicting state without a defined reconciliation policy.

## 9. Qualification plan

Future implementation must test:
- checkpoint creation and restart;
- capsule schema validation;
- missing, corrupted, and substituted artifacts;
- restore on a second supported environment;
- offline startup with network access disabled;
- interrupted synchronization and conflict recovery;
- backup restoration from an independent medium;
- bounded storage and resource exhaustion behavior.

No performance, durability, security, or cross-device compatibility claim is made until reproducible tests support it.

## 10. Explicit limitations

A simulated vGPU is an abstraction and does not create physical compute capacity. Model parameter count, active memory use, training progress, and inference throughput must be measured separately. Hardware-independent state format does not guarantee bit-identical inference across processors or runtimes.
