# RSU State and Resonance Learning 001

**Version:** 1.0.0  
**Maturity:** L1 proposal  
**Parent:** FRAS-001

## Purpose

Specify the next research layer above Semantic Representation Unit Packet 1.0.0: a state-transition and learning contract that can be implemented and tested without assuming that numeric vectors inherently encode meaning.

## 1. Packet versus state

The existing Semantic Packet 1.0.0 is a transport and validation envelope. This proposal introduces a runtime **RSU state** as a model-owned, versioned value derived from one or more packets.

A state record should identify:
- state ID and schema version;
- encoder and feature-schema identifiers;
- feature values and declared numeric scale;
- typed relations and relation provenance;
- scope and retention class;
- source packet references;
- state revision and creation/update event;
- confidence or uncertainty metadata, when supported by calibration.

## 2. State transition

A transition is a pure or explicitly stateful operation:

`next_state = T(current_state, input_event, parameters, context)`

The contract must identify:
- transition operator and version;
- allowed input types;
- parameter references;
- deterministic or stochastic mode;
- random seed when stochastic;
- resource limits;
- output state and transition evidence.

Unknown operators, incompatible schemas and scope mismatches fail closed.

## 3. Resonance feature contract

A resonance comparison may use a vector similarity term, phase alignment term and frequency affinity term. The initial score must be bounded and decomposable:

`score = w_v * vector_similarity + w_p * phase_alignment + w_f * frequency_affinity`

Weights, normalization and missing-feature behavior must be explicit. The implementation must reject non-finite values and incompatible feature schemas. No score may be labeled as truth, confidence or semantic correctness without independent calibration.

## 4. Candidate learning objectives

1. **Reconstruction:** reconstruct masked or corrupted state fields.
2. **Transition prediction:** predict the next state under a known event.
3. **Relation consistency:** predict or validate typed edges.
4. **Contrastive alignment:** bring equivalent states closer and distinguish unrelated states.
5. **Arithmetic consistency:** preserve exact results for declared arithmetic tasks.
6. **Memory retrieval:** retrieve scoped state and reconstruct the query-relevant relations.
7. **Simulation prediction:** predict a bounded environment transition and compare with observed state.

Each objective must define data construction, loss or scoring function, gradient/update mechanism, stopping rule and evaluation metric. If the learning mechanism is not gradient-based, document the update rule and convergence criteria instead.

## 5. Native communication and language adapters

RSU-to-RSU communication can use typed packets and state events. Human language remains at adapter boundaries unless a separately evaluated direct modality pathway is introduced.

A language adapter must report:
- encoder/decoder model and version;
- tokenizer usage, if any;
- packet feature schema;
- training and evaluation data provenance;
- uncertainty and unsupported-input behavior.

The phrase “non-token-native” refers to the internal protocol, not a guarantee that text encoding never uses tokens.

## 6. Memory and scope

Memory lookup must be scope-aware. A state from one tenant, user, task or simulation must not leak into another scope. Retention, deletion, checkpointing and provenance are explicit lifecycle operations. In-memory prototypes must be labeled ephemeral.

## 7. Required tests

- same-schema and cross-schema comparison;
- empty and malformed states;
- duplicate IDs and dangling relations;
- phase wraparound boundaries;
- frequency scale and unit mismatch;
- deterministic transition replay;
- random-seed reproducibility;
- scope isolation;
- active-state and graph-depth limits;
- corrupted memory and stale revision handling.

## 8. Open research questions

- Which feature ontology supports compositional semantic generalization?
- Can relation structure improve out-of-distribution reasoning?
- Does resonance comparison outperform cosine or learned similarity?
- Which update rule is stable and compute-efficient?
- How can uncertainty be calibrated across changing state representations?
- What information is lost at the language-to-RSU boundary?

## Status

This is a research contract proposal. It does not claim that a trainable RSU-native model or validated semantic encoder exists.
