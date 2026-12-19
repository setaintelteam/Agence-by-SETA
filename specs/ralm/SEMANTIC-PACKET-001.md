# Semantic Representation Unit Packet 001

**Version:** 1.0.0
**Maturity:** L2 contract; L3 reference validation.
**Purpose:** A structured, non-token interface for exchanging semantic features, intent, relationships and provenance between RALM components.

## Design

A Semantic Representation Unit (RSU) packet is a typed data structure, not a claim that meaning can be perfectly encoded as numbers. The packet may be produced by a language model, deterministic parser, human annotation or simulation. Its provenance must identify the source and transformation.

The packet includes:
- `intent`: domain and action labels;
- `units`: typed units with bounded integer feature vectors;
- `relations`: directed links between unit IDs;
- `scope`: owner-defined isolation boundary;
- `provenance`: source type, source ID and transformation identifier.

## Non-token principle

The internal protocol does not require text token IDs. It does not imply that arbitrary natural language can be understood without an encoder. A future encoder/decoder adapter is responsible for translating between ordinary language and this structured packet.

## Feature vector

Feature values are signed integers in a declared abstract scale. This version does not prescribe a universal ontology, embedding model, unit interpretation or learned geometry. Vectors are comparable only when their encoder ID, feature schema and dimension match.

## Security and limits

- Unknown fields are rejected.
- Scope is explicit.
- Unit IDs are unique within a packet.
- Relationship endpoints must reference units in the same packet.
- Feature count and unit count are bounded by schema and runtime limits.
- Packets are data, never executable instructions.
- Provenance and confidence are descriptive metadata, not proof of truth.

## Acceptance

Schema-valid synthetic packets pass; missing fields, unknown fields, invalid references, duplicate unit IDs, invalid feature dimensions and out-of-range feature values fail.
