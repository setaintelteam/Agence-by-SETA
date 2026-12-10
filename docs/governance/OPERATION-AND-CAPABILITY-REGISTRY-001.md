# Operation and Capability Registry Contract 001

**Status:** Proposal (L2); numeric mappings are intentionally unassigned pending owner review.
**Purpose:** Establish stable, provider-neutral operation and permission identifiers without guessing the meanings of legacy Make numeric fields.

## 1. Registry principles

1. Canonical identifiers are namespaced strings, versioned independently from transport codes.
2. A registry entry describes one operation, its input/output schema, side-effect class, supported modes, and required capabilities.
3. Unknown, disabled, deprecated, or version-incompatible entries fail closed.
4. Numeric codes used by existing Make scenarios are legacy transport values, not self-describing authority.
5. No numeric value is assigned a meaning by this proposal. Existing operation_code values 1–9 remain unresolved.
6. A mapping from canonical identifier to a legacy numeric code requires explicit owner approval, documented evidence, and round-trip tests.
7. A capability grant is scoped to principal, action, resource, environment/mode, validity interval, and constraints. A role label alone grants nothing.

## 2. Canonical operation identifier format

Recommended grammar: <domain>.<resource>.<verb>

Examples below are illustrative names only, not enabled operations:
- docs.task.validate
- repo.file.read
- repo.file.propose_update
- workflow.run.simulation

Identifiers must be lowercase ASCII, stable, and never reused for a different semantic action. Breaking semantic changes require a new identifier or major contract version.

## 3. Operation registry entry

| Field | Requirement |
|---|---|
| operation_id | Stable canonical identifier |
| registry_version | Registry semantic version |
| status | proposed, enabled, deprecated, disabled |
| description | Precise action semantics |
| input_schema / output_schema | Versioned schema references |
| required_capabilities | Explicit capability identifiers |
| resource_scope | Resource types and ownership constraints |
| allowed_modes | simulation, test, and/or live |
| side_effect_class | read_only, reversible_write, irreversible_write |
| idempotency | Required behavior and key scope |
| limits | Rate, quantity, size, cost, and deadline bounds |
| adapter_constraints | Permitted adapter IDs and version ranges |
| evidence_requirements | Verification and audit evidence |
| legacy_mappings | Optional reviewed transport mappings; absent by default |

## 4. Capability model

Capabilities represent narrow permissions, not broad job titles. Recommended naming grammar: <domain>.<resource>.<action>

Illustrative examples (not grants):
- repo.file.read
- repo.file.write
- workflow.execution.simulate
- workflow.execution.live
- ledger.entry.append
- identity.membership.read

A capability definition must specify allowed resource classes, mode, environment, constraints, and evidence source. Grants must be time-bounded and revocable. Deny overrides allow. Missing or conflicting evidence denies.

## 5. Permission levels and legacy numeric fields

No ordinal permission scale is defined here. A numeric level is unsafe unless its ordering, scope, issuer, inheritance rules, and downgrade/revocation behavior are specified and tested.

The existing Make fields requester_permission_level and required_permission_level are therefore treated as opaque legacy values. The current comparison requester_permission_level >= required_permission_level is not accepted as a trustworthy authorization decision by itself.

Likewise, identity_verified_code, approval_granted_code, execution_mode_code, and test_mode_code remain untrusted transport assertions until backed by authoritative sources and reviewed mappings.

## 6. Legacy Make operation codes 1–9

**Mapping status: unresolved.**

| Legacy field/value | Current known behavior | Canonical mapping |
|---|---|---|
| operation_code in range 1–9 | Range check only | Unassigned |
| execution_mode_code == 1 | Required by current gate | Meaning not authoritatively established |
| test_mode_code == 1 | Required by current gate | Meaning not authoritatively established |
| physical_gpu_claim_code == 0 | Required by current gate | Zero means no claim in current gate logic; retain prohibition |
| requester_permission_level | Compared numerically | Scale and issuer unresolved |
| required_permission_level | Compared numerically | Scale and derivation unresolved |

Do not infer that operation codes correspond to task types, scenario IDs, permission tiers, or the order in which tasks were created.

## 7. Registration and change control

- Registry changes require review by the designated owner.
- Changes are versioned and append an audit record.
- Numeric transport mappings require a separate compatibility table and positive/negative fixtures.
- Removing or narrowing a capability must take effect without waiting for a client update.
- An adapter may implement only operations explicitly listed in its descriptor.
- No registry document alone grants a capability or authorizes a live action.

## 8. Acceptance tests required before Make mapping

1. Every enabled canonical operation has a unique identifier and valid schemas.
2. Unknown and disabled operations are rejected.
3. Capability evaluation is scoped by principal, action, resource, mode, and expiry.
4. Missing, expired, revoked, or conflicting grants deny.
5. A TEST_ONLY decision cannot authorize live mode.
6. Legacy numeric mappings are tested both directions and cannot collide.
7. Changing task payload or target resource invalidates prior approval unless policy explicitly permits it.
8. Duplicate and replayed invocations do not duplicate side effects.
9. Audit records identify registry and policy versions without logging secrets.
10. A Make scenario cannot bypass the canonical policy decision.

## 9. Open decisions

- Designated registry owner and approval authority.
- Whether a numeric permission scale is needed at all.
- Exact canonical operation catalogue.
- Whether existing Make codes can be safely mapped or should be retired.
- Trusted source for identity, membership, grants, and approval evidence.
- Registry signing, distribution, caching, and revocation strategy.

Until these decisions and tests are complete, existing Make scenarios remain unchanged and inactive.

## 10. Machine-readable artifacts

- Draft 2020-12 entry schema: `schemas/operation-registry/1.0.0.schema.json`.
- Proposed, non-enabled fixture: `examples/operation-registry/proposed-docs-task-validate.json`.
- The schema includes an optional `legacy_mappings` array; each mapping requires a transport, field, value, mapping version, approver, approval timestamp, and evidence reference. This does not assign any current Make numeric code.
- A lightweight structural check confirmed the schema and fixture parse as JSON, required fixture fields are present, reviewed mapping fields are declared, and the validator includes positive/negative mapping cases. This is not full JSON Schema conformance; Ajv execution and hosted CI remain open.
