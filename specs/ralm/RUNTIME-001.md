# RALM Runtime Contracts 001 — Conversation, Simulation, Digital Reality and Swarms

**Status:** L1 interface proposal.  
**Version:** 0.1.0-draft.

## 1. Shared runtime envelope

Every runtime request declares:
- schema and protocol version;
- request, session, workspace and task IDs;
- actor/agent identity and capability reference;
- input RSU references or typed payload;
- environment/model revision;
- deadline and resource budget;
- idempotency key;
- provenance and correlation ID;
- requested output mode;
- authorization decision reference.

The runtime rejects unknown protocol versions, expired deadlines, over-budget tasks, invalid scopes and unauthorized capabilities.

## 2. Conversation runtime

A conversation turn is an event-driven state transition:
1. ingest modality-specific input;
2. produce candidate RSUs with provenance and uncertainty;
3. resolve entities only within authorized memory scope;
4. retrieve relevant evidence;
5. run typed reasoning/calculation/simulation tools;
6. validate the proposed response;
7. render via language or speech adapter;
8. persist only permitted memory updates.

Language generation may use a tokenizer internally. The semantic state graph remains the canonical working representation. Output quality must be compared with conventional chatbot baselines.

## 3. Simulation runtime

A simulation manifest defines:
- world/model ID and immutable revision;
- entity/component schemas;
- units and coordinate frames;
- clock/time-step semantics;
- transition rules and solver version;
- initial state and seed;
- boundary conditions;
- resource ceilings;
- expected invariants and acceptance criteria.

The simulation engine, not the language model, is authoritative for state transitions. A model may propose parameters or actions; the simulator validates them. Each result records backend class, numerical precision, solver status, warnings and reproducibility data.

## 4. Digital-reality runtime

A digital reality is a versioned collection of entities, relationships, components, events, rules and permissions. Each mutation is a command proposal with:
- target entity and expected revision;
- preconditions;
- typed change set;
- authorization scope;
- deterministic event ID;
- audit record;
- rollback or compensating action where possible.

Read-only observation is the default. External side effects, purchases, publication, messaging, device control or physical actuation require explicit human approval and a separately authorized adapter. A simulation is not a physical-world control channel.

## 5. Swarm runtime

Agents are independent, scoped workers with declared capabilities, budgets, model versions and trust levels. Messages use typed envelopes:
- task_offer;
- task_accept;
- evidence;
- result;
- uncertainty;
- handoff;
- cancel;
- failure.

A swarm coordinator:
- decomposes work into bounded DAGs;
- checks cycles, depth, fan-out and quotas;
- assigns least-privilege capabilities;
- deduplicates using idempotency keys;
- tracks deadlines and retries;
- verifies outputs and provenance;
- aggregates conflicting results without erasing disagreement.

Resonance similarity may rank candidate agents or related knowledge. It never grants identity, trust, permissions or execution authority.

## 6. Memory and synchronization

Memory is scoped by user/workspace/session/agent/task. Records include source provenance, confidence, retention, visibility and deletion propagation. Cross-agent sharing requires explicit policy. Agents must not infer that a shared RSU is globally public.

## 7. Safety and fault handling

- Tool outputs and external content are untrusted data.
- Model-generated content cannot redefine its own permissions.
- Commands are schema-validated and policy-checked.
- Timeouts, quotas and cancellation are mandatory.
- Partial failure is visible and cannot be reported as full success.
- Audit records are append-only within the configured trust boundary.
- Destructive actions require explicit approval and reversible procedures where feasible.
- No autonomous privilege escalation or self-modifying production policy.

## 8. Acceptance scenarios

1. Chat: resolve a pronoun from permitted context and preserve uncertainty.
2. Simulation: propose a parameter change, validate units and constraints, execute seeded simulation and record provenance.
3. Digital reality: reject a stale entity revision and unauthorized mutation.
4. Swarm: decompose a bounded task DAG, detect a cycle, collect two independent results and preserve disagreement.
5. Memory: verify scope isolation, retention expiry and deletion propagation.
6. Failure: cancel a long task and verify no post-cancellation side effect.
