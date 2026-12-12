# Tik.red Sprint 001 — Offline foundation

**Status:** Planned / partial implementation  
**Scope:** schemas, deterministic offline policy helpers, synthetic fixtures, tests  
**Safety mode:** no live camera, no audio, no model inference, no public posting, no real payments

## Deliverables
- Source authorization schema and default-deny evaluator.
- Non-identifying observation schema and allow-list validator.
- Nonsexual task schema and integer-minor-unit compensation calculator.
- Synthetic fixtures and adversarial tests.
- Explicit maturity and remaining-work record.

## Acceptance gates
1. Pending/revoked sources fail closed.
2. Audio is disabled.
3. Observation labels are allow-listed and human review remains required.
4. Sexual/intimate labels and task categories are rejected.
5. Compensation arithmetic uses integer minor units and checks disclosed allocations.
6. No live integration or payment is enabled by this sprint.

## Remaining work
- Wire JSON Schema validation into the existing Ajv validation scripts.
- Add retention/deletion workflow and privacy threat tests.
- Add a Book-OS manifest/package for Tik.red.
- Add a human review queue contract.
- Add model adapter interface in metadata-only mode; no footage ingestion until authorization/legal review.
- Run repository-wide tests and record output before claiming L4.
