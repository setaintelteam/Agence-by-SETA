# Native Make Migration — Wave 1 Adapters

## Source scenarios inspected

### 7222651 — SREEK OS Desktop Session Controller v2

Live scenario and module-configuration inspection confirmed:
- on-demand `scenario-service:StartSubscenario` trigger;
- required session/user/instance IDs, desktop profile, action, authentication status, session and instance states, and idempotency key;
- requested and capacity values for vCPU, vGPU, RAM and storage;
- module 4 admits resources only when every requested amount is nonnegative and no greater than capacity;
- module 2 checks resource admission first, then verified authentication and nonempty identifiers/key, then action/state predicates;
- start: new session + running instance;
- resume: suspended session + running instance;
- suspend: active session + running instance;
- close: active or suspended session (the Make expression does not require a running instance for close);
- outputs explicitly identify control-plane simulation only, no graphical renderer, no persistence, and admission-only/no reservation;
- no external connections were declared by the scenario detail response.

Native implementation: `src/adapters/sreek-os/desktop-session.mjs`.

The simulator now mirrors the inspected resource and action predicates and returns the same key decision/output labels. Its input validation is stricter for enumerated values than the Make UI itself. It still does not create a VM, render a desktop, persist a session, reserve resources, or perform physical execution. The idempotency key is required and echoed, but durable duplicate protection is not implemented.

### 7255807 — SREEK CHAT-001 Conversational Interface Gateway

Live scenario and module-configuration inspection confirmed:
- on-demand `scenario-service:StartSubscenario` trigger;
- one `ai-local-agent:RunLocalAIAgent` module labelled “SREEK LLM — Conversational Intelligence Core”;
- request fields for request/conversation IDs, message, division, context and operation;
- the agent system prompt instructs use of TRINE for deterministic arithmetic and TRIKA Default-Deny for test-only permission predicates; missing authorization evidence is false, TEST_ELIGIBLE_ONLY is not production permission, and physical actions, publication, spending, access changes and irreversible actions require explicit authorization;
- output maps state labels for TRINE, TRIKA, SF-001, Agence dispatch and GOBOS GB-024/025/026, while describing several integrations as pending;
- no external connections were declared in the scenario detail response. The AI-agent module configuration references a Make AI connection, but this audit did not inspect or copy its credentials.

Native implementation: `src/adapters/sreek-chat/conversation.mjs`.

This first pass validates and normalizes the request only. It does not call an LLM, reproduce the Make agent runtime/provider connection, execute the system prompt, or implement GB-024/025/026. TRINE arithmetic and TRIKA policy evaluation must be connected as separately testable native services before conversational parity can be claimed.

### 7222646 — SREEK OS Desktop Session Gateway v1

Live scenario and module-configuration inspection confirmed:
- inactive instant webhook trigger, hook ID `3120957`;
- calls controller scenario `SCN_7222651` and waits for its result;
- maps the webhook's session, identity, instance, action, state, idempotency and resource fields into the controller;
- responds HTTP 200 with JSON fields for session decision, execution/persistence/renderer state, resource decision and admitted virtual-resource quantities;
- no external connections were declared.

Native contract: `src/adapters/sreek-os/desktop-session-webhook.mjs`.

The new function is a pure request-to-response contract only. It is not an HTTP server, does not register a network listener, and does not publish a webhook URL. It composes with the native desktop-session simulator and preserves the response shape for future API integration.

### 7160706 — SF-MOD-001 SREEK Command Gateway v1

Live scenario and module-configuration inspection confirmed:
- inactive instant webhook trigger, hook ID `3102372`;
- writes a command record to a Make Data Store with overwrite disabled;
- stored fields include command ID, actor ID, source, division, action, command text, organization, approval-required flag, pending-approval status and receive timestamp;
- returns HTTP 202 with contract version `1.0.0`, `RECEIVED_PENDING_APPROVAL`, `approval_required: true`, and `execution: NOT_EXECUTED`;
- explicitly states that no operation was executed;
- no external connections were declared.

Native implementation: `src/agence/command-intake.mjs`.

The native function requires an injected append-only audit store and fails closed with HTTP-shaped 503 when it is absent. It returns 202 only after the store's append call succeeds. The repository does not yet supply a durable SF-001 storage implementation; the adapter interface is the boundary for that next milestone. Duplicate command IDs are surfaced as 409 when the storage adapter reports a duplicate. This module only records intake and never executes the command.

## Test coverage

`tests/adapters/native-migration-adapters.test.mjs` covers desktop session resource admission, identity status, state transition predicates including close behavior, idempotency-key requirement, and conversation request normalization.

## Parity and retirement status

Both scenarios were active in Make at the time of the live inventory. They have not been disabled. Desktop-session decision predicates have been inspected and mirrored in the native simulator; the Make conversational agent has been inspected at the prompt/configuration level but not replicated. Full parity still requires module-level integration tests, output comparison, error handling, run-history review, idempotency/recovery, and deployed native service verification. Do not retire either Make scenario until its full retirement gate is met.
