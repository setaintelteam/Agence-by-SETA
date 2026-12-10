# Native Make Migration — Wave 1 Adapters

## Source scenarios inspected

### 7222651 — SREEK OS Desktop Session Controller v2

Live scenario detail inspection confirmed:
- on-demand `scenario-service:StartSubscenario` trigger;
- inputs for session/user/instance identifiers, desktop profile, requested action, authentication status, current session and instance states, idempotency key, and requested/capacity values for vCPU, vGPU, RAM and storage;
- outputs include session decision, execution mode, persistence/renderer state, resource admission, reservation/ledger key and remaining capacity;
- no external connections were declared by the scenario detail response.

Native first pass: `src/adapters/sreek-os/desktop-session.mjs`.

The native implementation currently provides deterministic validation, state-transition checks and capacity admission. It explicitly reports that persistence and renderer integration are not implemented and that no physical execution occurred. The Make module parameters and math expressions have not yet been inspected, so behavioral parity is not established.

### 7255807 — SREEK CHAT-001 Conversational Interface Gateway

Live scenario detail inspection confirmed:
- on-demand `scenario-service:StartSubscenario` trigger;
- one `ai-local-agent:RunLocalAIAgent` module labelled “SREEK LLM — Conversational Intelligence Core”;
- request fields for request/conversation IDs, message, division, context and operation;
- response fields include response, language engine, TRINE, TRIKA, SF-001, Agence dispatch, execution and GOBOS states;
- no external connections were declared by the scenario detail response.

Native first pass: `src/adapters/sreek-chat/conversation.mjs`.

This first pass validates and normalizes the request only. It does not call an LLM, reproduce the Make agent prompt/configuration, or implement GB-024/025/026. Those remain explicit parity tasks.

## Test coverage

`tests/adapters/native-migration-adapters.test.mjs` covers valid/invalid desktop session decisions, identity status, capacity constraints, state transitions, and conversation request normalization.

## Parity and retirement status

Both scenarios are still active in Make at the time of the live inventory. They have not been disabled. The native adapters are initial replacements of their public input contracts, not full replacements of their complete module behavior. Do not retire either Make scenario until module configuration, mappings, error handling, run history, idempotency and output parity have been audited and the native implementation is deployed and verified.
