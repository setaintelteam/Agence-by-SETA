# RSU State Transition Contract 001

**Version:** 1.0.0  
**Maturity:** L2 contract; Sprint 025 reference runtime is an initial implementation candidate.

## 1. State object

An RSU state is created only from a validated Semantic Representation Unit Packet 1.0.0. It contains:
- `state_version`: contract version;
- `state_id`: stable bounded identifier;
- `revision`: non-negative safe integer;
- `encoder`: encoder ID, feature schema ID and dimension;
- `scope`: exact scope type and scope ID;
- `units`: validated units with normalized phase;
- `relations`: references to existing units;
- `provenance`: source and transformation identifiers.

The packet is not mutated. State and event data are inert data, never executable instructions.

## 2. Transition event

Every event carries `event_id`, `expected_revision`, `scope_type`, `scope_id`, `unit_id` and an operation-specific payload. The scope must exactly match the state and expected revision must equal the current revision.

## 3. Operations

| Operation | Payload | Semantics |
|---|---|---|
| `feature-delta` | integer `delta[]` | Add component-wise within the feature bounds |
| `phase-shift` | finite `delta_radians` | Add and normalize phase to [-pi, pi] |
| `frequency-scale` | positive finite `factor` | Multiply frequency within declared limits |
| `confidence-delta` | integer `delta_micros` | Adjust confidence within [0, 1,000,000] |

Each accepted event increments revision once. Operations return a new state; the input state remains unchanged.

## 4. Failure semantics

- `SCOPE_MISMATCH`: event scope differs from state scope.
- `REVISION_CONFLICT`: expected revision is stale or ahead.
- `UNKNOWN_UNIT`: target unit is absent.
- `UNSUPPORTED_OPERATION`: operation is not in the allowlist.
- `VALUE_OUT_OF_RANGE`: a resulting numeric value exceeds its bounds.
- `INVALID_RSU_STATE`: malformed state or event.

Failures do not mutate the source state.

## 5. Replay

Replay applies an ordered event array sequentially. Each event's expected revision must match the revision produced by the preceding event. Fixed initial state and fixed ordered events must produce byte-equivalent JSON-compatible output.

## 6. Resource limits

State units are limited to 256 and feature dimensions to 4096, inherited from the packet contract. Replay input is capped at 100,000 events. Host applications should impose tighter task-specific limits.

## 7. Limitations

The transition engine is not a learning algorithm. Feature deltas are explicit external update events; they are not inferred from data or optimized against a loss. No semantic accuracy, intelligence, training speed or GPU-equivalence claim follows from this contract.
