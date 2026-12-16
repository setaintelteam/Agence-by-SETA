# SF-SCHEMA-001 — Domain Schema Engineering and Validation Plan

**Version:** 0.1.0  
**Status:** Draft for owner review  
**Maturity:** L2 — implementation plan; executable domain schemas are not included  
**Depends on:** SF-MASTER-001, SF-ARCH-001, SF-RESEARCH-001, SF-INT-001, SF-DATA-001  
**Repository target:** `docs/septillion-fluidic/SF-SCHEMA-001-SCHEMA-ENGINEERING-PLAN.md`

## 1. Purpose

Define a controlled path from the SEPTILLION FLUIDIC Universal Data Model to machine-readable JSON Schemas, fixtures, and automated validation.

This plan is deliberately documentation-first. It does not claim that domain schemas, validators, runtime enforcement, storage services, or scientific simulations have been implemented.

## 2. Engineering objectives

1. Convert the seven approved domain contracts into independently versioned JSON Schemas.
2. Reuse existing Agence contracts for tasks, research, computation, proof, authorization, and audit.
3. Make records explicit, bounded, typed, and interoperable.
4. Validate both individual records and cross-record relationships.
5. Preserve scientific provenance and distinguish evidence from creative presentation.
6. Keep large binary and numerical payloads outside small metadata manifests.
7. Provide reproducible examples and negative fixtures before runtime integration.
8. Keep the first implementation local, deterministic, synthetic, and test-only.

## 3. Existing repository conventions to preserve

The inspected repository contains JSON Schema Draft 2020-12 contracts, including:

- `schemas/task-envelope/1.0.0.schema.json`
- `schemas/computation-run/1.0.0.schema.json`

The Task Envelope uses an `urn:seta:schemas:...` identifier pattern. The Computation Run schema uses an HTTPS example identifier. This difference is an existing convention inconsistency; this plan does not silently declare either pattern globally canonical.

Before schema implementation, inspect the remaining relevant schemas and validators, then record a repository-wide decision on:

- JSON Schema dialect and supported validator behavior.
- Canonical schema identifier pattern.
- File naming and directory conventions.
- Date-time format enforcement.
- Shared definitions versus self-contained schemas.
- Test and validation command integration.

Do not change existing schemas merely to make the new domain documents look uniform. Any shared-convention migration requires its own compatibility assessment.

## 4. Seven-schema implementation sequence

Implement one contract at a time, in this order:

| Order | Schema ID | Proposed file | Primary responsibility |
|---:|---|---|---|
| 1 | `sf:world-manifest` | `schemas/septillion-fluidic/world-manifest/1.0.0.schema.json` | World identity, scale, spatial and temporal references |
| 2 | `sf:entity-manifest` | `schemas/septillion-fluidic/entity-manifest/1.0.0.schema.json` | Durable entities and typed relationships |
| 3 | `sf:state-snapshot` | `schemas/septillion-fluidic/state-snapshot/1.0.0.schema.json` | Time-indexed values, units and uncertainty |
| 4 | `sf:event-record` | `schemas/septillion-fluidic/event-record/1.0.0.schema.json` | Events, participants, sequence and effects |
| 5 | `sf:field-manifest` | `schemas/septillion-fluidic/field-manifest/1.0.0.schema.json` | Spatial or temporal scalar/vector/tensor fields |
| 6 | `sf:scene-manifest` | `schemas/septillion-fluidic/scene-manifest/1.0.0.schema.json` | Reconstructable animation and educational scenes |
| 7 | `sf:creative-asset-record` | `schemas/septillion-fluidic/creative-asset-record/1.0.0.schema.json` | Media identity, lineage, rights and artifact references |

The paths and identifiers above are proposals, not existing files. Confirm repository conventions before creating them.

## 5. Shared contract requirements

Each schema must explicitly decide and document:

- Required fields and optional fields.
- Closed or extensible object behavior (`additionalProperties` or controlled extension points).
- String length, array size, numeric and payload bounds.
- Stable record identity and typed reference structure.
- Schema version and record revision semantics.
- Status vocabulary and permitted lifecycle transitions.
- Timestamp syntax and semantic constraints.
- Unit and coordinate-frame representation.
- Evidence class and provenance references where factual claims are made.
- Unknown, missing, null, and not-applicable semantics.
- Compatibility and deprecation behavior.

Do not require every field on every record to carry a scientific evidence class. Apply evidence classification to claims and values for which it is meaningful; fictional and presentation-only content must remain distinguishable.

## 6. Shared definitions and reference design

A shared definitions file may be introduced only after inspecting existing repository patterns and confirming validator support for local references.

Candidate reusable definitions:

- Domain record envelope.
- Typed record reference.
- Provenance reference.
- Evidence class.
- Timestamp and model-time representation.
- Quantity with unit or explicit dimensionless status.
- Coordinate-frame reference.
- Uncertainty descriptor.
- Version and revision descriptor.
- External artifact reference.

Avoid a generic catch-all schema that weakens domain-specific validation. A World reference must not be accepted where an Asset reference is required.

Cross-file JSON Schema references validate structure, but do not by themselves prove that a referenced record exists, that its revision is current, or that two records are semantically compatible. Those checks require a separate relationship validator or repository service and must be reported as such.

## 7. Validation layers

### Layer A — JSON Schema validation

Validate each fixture against the correct schema and dialect. Enable date-time format assertions in the validator configuration rather than assuming every validator enforces formats by default.

### Layer B — Semantic validation

Check rules that JSON Schema alone cannot reliably establish, including:

- Referenced record existence and type.
- Revision compatibility and supersession.
- Unit dimensional compatibility.
- Coordinate-frame compatibility and declared transforms.
- State timestamps and simulation-step consistency.
- Event sequence and causal claims.
- Scene references to required entities and assets.
- Field domain and sampling consistency.
- Asset lineage and rights constraints.

### Layer C — Reproducibility validation

For generated or simulated records, verify that the record identifies the source inputs, model or algorithm version, parameters, random seed where applicable, computation run, and limitations.

### Layer D — Safety and release validation

Reject secrets and unnecessary personal data. Keep real personal, clinical, credential, and restricted research data out of public fixtures. Require rights review before public distribution of creative assets.

A successful schema check is not scientific validation, proof of a model, authorization to execute, or approval to publish.

## 8. Fixture matrix

Each domain schema must include, at minimum:

1. Minimal valid fixture.
2. Fully populated valid fixture.
3. Missing required identity field.
4. Invalid type discriminator.
5. Malformed timestamp or time representation.
6. Invalid or missing unit declaration where required.
7. Malformed typed reference.
8. Unsupported schema version.
9. Boundary-value and oversized-input cases.
10. Unknown-versus-missing-versus-not-applicable cases.

Additional domain-specific negative cases:

- World: missing coordinate convention or ambiguous scale.
- Entity: wrong parent/reference type.
- State: vector without a frame, or variable without required unit semantics.
- Event: invalid participant role or inconsistent sequence.
- Field: invalid dimensions, sampling or payload reference.
- Scene: missing reconstruction dependency or scientific value altered through an unmarked presentation override.
- Asset: missing rights status or broken source-asset lineage.

Fixtures must be synthetic and must not imply real measurements.

## 9. First demonstrator: Neptune-inspired fluidic scene

Use a bounded educational case study, not a full planetary simulator.

Proposed demonstrator records:

1. A World Manifest for a Neptune case-study environment.
2. An Entity Manifest for one original animated marker or fictional probe.
3. A Field Manifest for a small synthetic scalar field.
4. A State Snapshot for a few declared time steps.
5. An Event Record for a simple state transition.
6. A Scene Manifest that visualizes the field and entity.
7. A Creative Asset Record for the original marker artwork or sound cue.

Requirements:

- Clearly label synthetic values as synthetic.
- Do not present illustrative values as measured Neptune data.
- Declare units, coordinate frame, time basis, field resolution and model limitations.
- Keep visual exaggeration in presentation overrides.
- Record the exact schema and model versions used.
- Ensure the scene can be reconstructed from its manifest and referenced assets.

The demonstrator is a contract test, not evidence of life on Neptune, a validated planetary fluid solver, or a production renderer.

## 10. Agence integration boundary

Reuse existing Agence records:

- Task Envelope for scoped work requests and authorization context.
- Research Concept Note for research scope, methods, ethics, provenance and budget status.
- Computation Run for bounded reproducibility records.
- Proof Record for claims and their proof/evidence status.
- SF Master Task Registry for task dependencies, ownership, acceptance and implementation references.
- Existing audit and authorization contracts where applicable.

SEPTILLION FLUIDIC records describe domain objects. They do not replace task envelopes, proof records, audit events, or authorization decisions.

The proposed `SEPTILLION-FLUIDIC` task workstream value remains a separate compatibility decision. Inspect the current registry schema and all consumers before proposing an enum change. Do not edit a shared enum as a side effect of domain schema work.

## 11. Proposed test organization

After repository conventions are confirmed, use a dedicated domain test area, for example:

- `tests/schemas/septillion-fluidic/`
- `tests/fixtures/septillion-fluidic/valid/`
- `tests/fixtures/septillion-fluidic/invalid/`

These are proposed paths. Reuse the repository's actual test runner and package scripts; do not introduce a new dependency or duplicate validator if an existing one is suitable.

Tests should report separately:

- Schema parse/load result.
- Fixture validation result.
- Semantic relationship validation result.
- Reproducibility checks.
- Safety and rights checks.

Do not report unexecuted tests as passing.

## 12. Change control and compatibility

- Use semantic versioning for each schema.
- Pin the schema version in every released record.
- Additive optional fields may qualify for a MINOR release only if existing consumers remain compatible.
- Required-field changes, changed meaning, incompatible type changes, or tightened constraints that reject previously valid records require a MAJOR release or an explicit migration plan.
- PATCH releases correct compatible schema defects without changing intended record meaning.
- Every migration includes before/after fixtures, deterministic migration rules, and compatibility tests.
- Released records are not silently rewritten; issue a new revision and link supersession.
- Deprecations require a stated replacement, notice period, and removal gate.

## 13. Resource and security boundaries

- No new paid services, databases, queues, hosted validators, renderers, or GPU infrastructure are required for this milestone.
- Prefer the repository's existing toolchain.
- Keep payload sizes bounded and store large media/field data as referenced artifacts.
- Do not fetch or execute untrusted artifact references during validation.
- Treat hashes as integrity identifiers, not proof of authorship or trusted identity.
- Keep validation local or in existing repository CI, with synthetic fixtures only.

## 14. Decision register

| Decision | Proposed default | Approval required |
|---|---|---|
| JSON Schema dialect | Draft 2020-12, matching inspected contracts | Yes |
| Schema ID convention | Decide after full repository audit | Yes |
| Domain schema directory | `schemas/septillion-fluidic/` | Yes |
| Shared definitions | Only after validator/reference compatibility check | Yes |
| Quantity representation | Explicit value, unit, and dimensionless flag where applicable | Yes |
| State variables | Typed list initially, pending review | Yes |
| External payloads | Versioned artifact references | Yes |
| Semantic validator | Separate from JSON Schema validation | Yes |
| Task registry enum extension | Defer pending consumer audit | Yes |
| First demonstrator | Synthetic Neptune-inspired fluid field and original animated entity | Yes |

## 15. Acceptance criteria

This milestone's plan is ready for review when:

- [ ] Existing schema and validator conventions have been audited.
- [ ] The seven-schema sequence and boundaries are approved.
- [ ] Shared record/reference/quantity definitions are approved.
- [ ] The distinction between structural and semantic validation is accepted.
- [ ] Fixture requirements are accepted.
- [ ] Neptune demonstrator is bounded and synthetic.
- [ ] Agence contract reuse is confirmed.
- [ ] Workstream enum changes are either approved with migration evidence or explicitly deferred.
- [ ] No production or scientific-validation claim is made without evidence.

## 16. Exit and next milestone

After approval, the next milestone should implement only the first vertical slice:

1. World Manifest schema.
2. Entity Manifest schema.
3. Minimal valid and invalid fixtures for both.
4. Existing-validator integration.
5. Focused tests and a documented validation report.

Do not implement all seven schemas in one unreviewed batch. Prove the conventions with the first two records, then apply the accepted pattern to State, Event, Field, Scene, and Asset.

**Milestone 4 is a schema engineering plan. It does not itself implement schemas, validators, runtime integrations, scientific models, or a released product.**
