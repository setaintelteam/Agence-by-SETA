# Independent Proof Verifier Adapter Contract 001

**Status:** L2 specification  
**Sprint:** SPRINT-007  
**Purpose:** Define an independent, bounded verification boundary for formal proof artifacts.

## 1. Trust rule

The model, agent or researcher that proposes a proposition or proof is not the authority that verifies it. A verifier must independently parse and check the proof artifact in a declared formal system. Natural-language plausibility, repeated model agreement, confidence scores, citations alone, and finite computational examples are not formal verification.

## 2. Adapter operations

A verifier adapter exposes:

- `describe()`: tool identity, version, supported formal systems, input formats and resource limits.
- `validateArtifact(artifact)`: reject malformed or unsupported proof artifacts before execution.
- `verify(artifact, context)`: run the checker in an isolated, resource-bounded environment.
- `health()`: report local availability; health is not a correctness or trust guarantee.
- `recordEvidence(result)`: produce a structured result linked to the exact artifact digest and environment.

## 3. Request contract

A verification request contains:
- request ID and schema version;
- claim ID and claim version;
- exact proposition and explicit assumptions;
- formal system and logic/kernel version;
- proof artifact reference and SHA-256 digest;
- verifier adapter ID and pinned version;
- maximum CPU time, memory, output size and wall-clock duration;
- offline/online mode and permitted filesystem/network scope.

The runtime rejects unknown fields, missing digests, unsupported formal systems, oversized artifacts and requests exceeding configured limits.

## 4. Result contract

A result contains:
- request and claim identifiers;
- artifact digest;
- verifier name and immutable version;
- formal system and kernel/version;
- outcome: accepted, rejected, unknown, timeout or error;
- bounded resource usage;
- timestamp and reproducibility/environment reference;
- structured diagnostics.

Only an accepted result from a reviewed verifier for the exact artifact and proposition may support PROVEN status. An unknown, timeout, error or rejected result cannot be overridden by a language model.

## 5. Isolation and security

- Treat artifacts as untrusted input.
- Run in a sandbox with no network by default.
- Enforce CPU, memory, disk, process and output limits.
- Pin verifier binaries, dependencies and formal libraries.
- Keep signing keys and credentials outside the verifier.
- Record crashes and rejected artifacts without executing embedded scripts.
- Require human review before adding a new verifier or changing its trust status.

## 6. Formal-system boundaries

A proof is valid relative to its formal system, axioms, definitions and assumptions. The record must identify those boundaries. A proof in one system does not automatically establish a proposition under different axioms or semantics. Incompleteness and undecidability mean some propositions cannot be decided by a given formal system.

## 7. Initial qualification tests

1. Accept a known-good proof artifact.
2. Reject a syntactically malformed artifact.
3. Reject a proof for a different proposition.
4. Reject an artifact whose digest does not match.
5. Reject unsupported formal-system versions.
6. Return timeout/unknown for resource exhaustion.
7. Confirm no network access and no arbitrary external side effects.
8. Reproduce the same result from the same pinned artifact and verifier build.

## 8. Maturity and exclusions

This contract is L2 only. No proof assistant, theorem prover, solver, verifier sandbox or universal proof capability is claimed as integrated by this document. Tool selection requires a separate compatibility, licensing and security review.
