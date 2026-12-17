# SETA Science Motion — Agence Task Integration Contract 001

**Project:** SSM-001  
**Version:** 0.1.0-draft  
**Maturity:** L2 integration design  
**Existing contracts:** Task Envelope 1.0.0, Task Graph 1.0.0, Research Workload 1.0.0, Computation Run 1.0.0, Proof Record 1.0.0.

## 1. Purpose

Connect Science Motion work to Agence's existing task lifecycle, bounded task graph, computation replay and evidence records. This is an integration specification, not a claim that new task handlers or agents have been implemented.

## 2. Proposed task types

| Task type | Purpose | Initial mode |
|---|---|---|
| `science_motion.research_brief` | Prepare a sourced research brief and claim register | simulation |
| `science_motion.model_card` | Define variables, units, assumptions and limitations | simulation |
| `science_motion.worksheet_replay` | Execute a supported offline arithmetic worksheet through the existing replay module | test |
| `science_motion.scene_validate` | Validate scene schema and semantic constraints | test |
| `science_motion.storyboard_package` | Assemble script, scenes and captions for review | simulation |
| `science_motion.render_preview` | Request a bounded local preview from a future renderer adapter | test; not implemented |
| `science_motion.review_package` | Assemble evidence and human review checklist | simulation |
| `science_motion.publish` | External platform publication | disabled; separate authorization and integration required |

## 3. Task envelope use

Every task uses the existing Task Envelope schema and lifecycle. Populate:
- `task_type` with one of the registered task types above;
- `actor` with the authenticated human, service or agent principal;
- `mode` as simulation or test during this milestone;
- `authorization.decision` as TEST_ONLY, with narrowly scoped capabilities;
- `idempotency_key` with a stable key;
- `payload` with the task-specific versioned payload;
- `correlation_id` and `parent_task_id` for related pipeline stages;
- `evidence_refs` for research, model, scene or review records.

A valid envelope does not establish identity or authorization by itself. The existing authentication and policy layers must evaluate the actor, current permissions, exact resource, mode and scope.

## 4. Payload boundaries

Payloads are JSON data validated against task-specific schemas. They may contain repository-relative document references, source metadata, bounded numeric inputs and schema-versioned scene records. They must not contain executable code, credentials, arbitrary shell commands or untrusted instructions for an agent to follow as policy.

The scene schema is `schemas/animation-scene/1.0.0.schema.json`. Worksheet payloads must conform to the existing Arithmetic Worksheet schema and runtime constraints. Only worksheet operations supported by the current arithmetic runtime may be replayed.

## 5. Agent role separation

Proposed roles:
- Research Curator: gather sources and map claims; cannot approve its own research.
- Model Analyst: declare equations, variables, units, assumptions and limitations.
- Arithmetic Verifier: run supported deterministic test vectors and record replay evidence.
- Storyboard Designer: produce narration, captions and scene data.
- Scene Validator: perform schema and semantic checks; cannot certify scientific truth.
- Domain Reviewer: human or qualified reviewer evaluates domain claims and model appropriateness.
- Accessibility Reviewer: checks captions, contrast, legibility and motion safety.
- Release Approver: records explicit human authorization for distribution.

Agent output is untrusted draft material. Separate role identities do not automatically constitute independent validation; reviewer qualifications and conflicts must be recorded.

## 6. Evidence chain

A completed prototype package should link:
1. task envelope and lifecycle events;
2. source/claim register;
3. model card and parameter record, if applicable;
4. worksheet and computation replay record, if applicable;
5. scene document and validation result;
6. storyboard/script and caption transcript;
7. render metadata and output digest, if a renderer is later implemented;
8. scientific, mathematical, accessibility and rights reviews;
9. human release approval.

Use the existing Computation Run record for supported arithmetic replay. Use Proof Record for proposition and evidence status where appropriate. Neither record makes a scientific simulation a formal proof.

## 7. Bounds and operational safety

Every task must have explicit limits for task count, fan-out, depth, retries, runtime, memory, input size and output size. Reject unbounded loops, recursive expansion, arbitrary network access, dynamic code execution and uncontrolled agent delegation.

The first milestone does not authorize new spending, paid APIs, remote compute, production publishing or changes to existing infrastructure. Any future renderer must declare local/remote execution, resource limits, output retention and cost ceiling before approval.

## 8. Publishing gate

The `science_motion.publish` task type is a reserved future identifier only. It must be rejected by current handlers until a separate platform adapter, credential model, permission scope, human approval, idempotency strategy, audit record and rollback/correction procedure are implemented and reviewed. Preparing metadata is not publishing.

## 9. Acceptance criteria

- Task types are registered with explicit versions and payload schemas before dispatch.
- All milestone tasks run simulation/test only.
- Authorization is evaluated independently of envelope syntax.
- Task graph dependencies are acyclic and bounded.
- Computation replay is limited to supported worksheets.
- Scene validation cannot grant scientific approval.
- External publishing is disabled.
- Results and failures are recorded with correlation and evidence references.
