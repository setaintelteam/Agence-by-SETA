# Arithmetic Automation Book Series 001

**Status:** L1 requirements / L2 architecture proposal  
**Version:** 0.1.0-draft  
**Parent:** AGENCE BOOK-OS-001

## Purpose

Define interoperable, versioned arithmetic books for calculation, simulation planning, research retrieval, workload orchestration and evidence publication. A book is a package interpreted by a separately implemented runtime; it is not inherently executable and cannot grant itself permissions.

## Twelve-book catalogue

| ID | Title | Scope |
|---|---|---|
| AAR-001 | Universal Arithmetic Engine | Numeric conventions, units, precision and reference vectors |
| AAR-002 | Arithmetic Automation | Task definitions, dependencies, retries, checkpoints and scheduling |
| AAR-003 | Simulation Swarm Mathematics | Partitioning, aggregation, deterministic seeds and reconciliation |
| AAR-004 | Quantum Arithmetic | State vectors, operators, circuits, noise and classical simulation limits |
| AAR-005 | Molecular Vitalistics | Molecular data, structure provenance and computational biology |
| AAR-006 | Peptide Discovery Arithmetic | Sequence representation, descriptors and computational screening |
| AAR-007 | Protein Interaction Arithmetic | Binding hypotheses, interaction features and uncertainty |
| AAR-008 | Cellular Longevity | Senescence, repair, metabolism and cell-state model interfaces |
| AAR-009 | Cancer Evolution and Resistance | Clonal evolution, heterogeneity and resistance hypotheses |
| AAR-010 | Human Healthspan and Lifespan Models | Population, organism and healthspan model composition |
| AAR-011 | Research Prediction and Validation | Calibration, uncertainty, baselines and falsification |
| AAR-012 | Book Interconnection Protocol | Search, pull, push, sync, access policy and provenance |

This catalogue is a scope baseline, not a claim that the books or their research contents are complete.

## Standard package requirements

Each book includes a stable ID, semantic version, manifest, human-readable chapters, machine-readable schemas, pinned dependencies, arithmetic definitions, units and precision policy, test vectors, input/output contracts, resource limits, evidence labels, source provenance, known limitations, change history, locale links, package digest and release-signature metadata.

Descriptive content is never executable authority. Executable extensions require separate review, signing, sandboxing and runtime authorization.

## Push, pull, sync and execute

- PULL retrieves authorized records by stable ID or indexed query, version and evidence filter.
- PUSH submits proposed records to an intake/review queue; it does not publish verified knowledge.
- SYNC reconciles package versions, dependencies, corrections, tombstones and conflicts.
- EXECUTE invokes only a registered operation through an authorized runtime; it never executes arbitrary chapter text.

Every operation has authenticated caller context, a request ID, schema version, access-policy decision, provenance references and structured errors. Private data access is enforced outside model-generated text.

## Evidence classes

Use distinct labels: HYPOTHESIS, COMPUTATIONAL_RESULT, REPRODUCED_RESULT, EXPERIMENTAL_RESULT, CLINICAL_EVIDENCE, CONSENSUS_REFERENCE and RETRACTED_OR_SUPERSEDED. Confidence scores must identify their calibration method and target. Evidence classes must not be collapsed into one opaque score.

## Research boundaries

Longevity and peptide books are computational research aids. They may model published mechanisms, compare evidence, estimate uncertainty and identify gaps. They must not present simulations as proof of human lifespan extension, safety or efficacy; prescribe peptide use, dosing, synthesis or administration; or turn an in-silico candidate into a treatment claim without appropriate experimental and clinical evidence. Human-subject, wet-lab and clinical work requires appropriate expert, ethics, regulatory and safety processes.

## Workload requirements

AAR-002 and AAR-003 define bounded task count, depth, fan-out, wall time, memory and storage; deterministic task IDs and idempotency; dependency-DAG validation and cycle rejection; bounded retries; checkpoint and recovery; cancellation and deadline propagation; duplicate detection; quotas and fairness; failure isolation; provenance for code, model, parameters, dataset and environment; aggregation and partial-result semantics; and resource/cost estimates before paid or scarce compute is used.

Large workload capacity is a design target, not a claim of available compute. Unbounded automatic expansion is prohibited.

## Quantum arithmetic requirements

Every result identifies one execution class: classical exact arithmetic, classical numeric simulation, classical quantum simulator, quantum-inspired method, or verified quantum hardware. Record backend/library version, precision, state-size or qubit limits, noise assumptions, seed and hardware evidence where applicable. Resource estimators must reject infeasible jobs before allocation. Balanced ternary does not itself confer quantum behavior or cryptographic security.

## Acceptance criteria

- Twelve IDs are unique and indexed.
- Package manifests validate against a versioned schema.
- Unknown schema versions and undeclared operations fail closed.
- PULL enforces access policy.
- PUSH enters review, never directly verified publication.
- SYNC detects incompatible versions and conflicts.
- EXECUTE invokes only registered operations with bounded inputs/resources.
- Simulation outputs include reproducibility metadata and evidence class.
- Offline fixtures cover success, rejection, conflict, timeout and recovery.

**Current status:** requirements and architecture only. No runtime, API, compute fleet, biological validation or quantum hardware integration is claimed.
