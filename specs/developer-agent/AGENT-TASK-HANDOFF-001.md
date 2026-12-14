# Developer Agent Task Handoff 001

**Status:** Draft contract (L2); no agent runtime or autonomous swarm is claimed.  
**Schema:** `schemas/developer-agent/task-envelope/1.0.0.schema.json`

## Purpose

Define a bounded, versioned task envelope for the developer-agent workforce described in Developer-Agent Workforce 001. The Lead remains accountable for decomposition, review, integration and final reporting. Specialists receive only scoped context and workspace references.

## Required contract

A task records:
- task/project identity and contract version;
- objective, context references, input artifacts and acceptance criteria;
- assigned role and agent identifier;
- allowed tools, denied actions and workspace reference;
- dependencies, deadline and bounded model/token/cost/attempt budgets;
- lifecycle state, timestamps and attempt number;
- result summary, output artifacts, tests, evidence references and risks;
- optional handoff target and independent reviewer/acceptor identifiers.

## Permission model

The task's allowed tools must be a subset of the assigned role's allowlist. The task must preserve every denial declared by the role registry; it may add further denials but cannot remove role-level restrictions. Runtime dispatch must check the task envelope and role registry together.

The schema validates structure. The validator performs the current semantic allowlist checks against the role registry. Neither is a production authorization service.

## Acceptance integrity

An accepted task must include a result summary, output artifact, test evidence, reviewer and acceptor. The assigned implementer cannot review or accept its own work. A Lead or independent reviewer must verify acceptance criteria before integration. The runtime must bind the acceptance decision to the exact task revision and artifact digests.

## Resource and cost controls

The budget requires maximum model calls, input/output tokens, USD cost and attempts. Zero-cost/no-model-call fixtures are used in this sprint. A runtime must stop dispatch when any ceiling is reached. No paid model calls are authorized by this contract.

## Lifecycle

States are `queued`, `ready`, `running`, `review`, `accepted`, `blocked`, `rejected`, `cancelled`, and `failed`. Runtime transition validation, cancellation, idempotency and durable task storage remain separate implementation requirements.

## Validation

Run `npm run validate:agent-task-envelope`; included in `npm run validate:all`. The validator checks a positive accepted-task fixture, rejects self-approval semantically, and rejects role-tool escalation semantically.

## Non-goals

No autonomous agent runtime, parallel swarm, paid inference, secret access, production deployment, external write, or human approval authority is created by these schemas. Human review remains required for protected actions.
