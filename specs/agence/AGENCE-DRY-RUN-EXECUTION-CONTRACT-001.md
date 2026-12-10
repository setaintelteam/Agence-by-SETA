# AGENCE DRY-RUN EXECUTION CONTRACT 001

Status: implementation prototype; qualification pending.

## Purpose
Compose Sprint 010 admission controls with bounded swarm execution without enabling external side effects.

## Required gates
- Task envelopes must validate.
- Only simulation or test execution modes are accepted.
- Provider must explicitly identify itself as a fake provider.
- Capability admission occurs before executor invocation.
- Admission and execution idempotency claims use separate namespaces.
- Admitted reservations are released after execution, including thrown errors.
- Output identifies dry-run mode and explicitly reports dispatch, paid usage and physical GPU claims as false.

## Failure behavior
Rejected tasks are excluded from execution. If no task is admitted, the run is blocked without invoking a provider. Executor errors propagate after reservation release. No automatic recovery replay is authorized.

## Non-goals
No production scheduler, multi-host consensus, paid provider access, Make activation, hardware execution, TRINE compiler, or TRIKA runtime is established.

## Qualification
Tests are authored in `tests/agent-orchestration/dry-run-runtime.test.mjs`; execute them in a supported Node.js environment before raising qualification.
