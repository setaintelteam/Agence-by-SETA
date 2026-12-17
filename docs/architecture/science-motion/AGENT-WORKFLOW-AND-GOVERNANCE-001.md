# Agence Science Motion Agent Workflow and Governance 001

**ID:** SSM-AGENT-001 | **Version:** 1.0.0-draft | **Maturity:** L2 workflow design; no autonomous swarm runtime is claimed.

## 1. Objective
Describe how specialized agents or human contributors may collaborate on a Science Motion task while preserving bounded permissions, traceability and independent review.

## 2. Roles
- **Intake Coordinator:** confirms scope, audience, learning objective and constraints.
- **Research Curator:** finds and registers sources; cannot approve own scientific claims.
- **Domain Analyst:** defines system boundaries, variables and assumptions.
- **Model Builder:** proposes calculations or simulation specifications; cannot self-certify validity.
- **Arithmetic Verifier:** checks exact calculations and representation conversions.
- **Storyboard Designer:** translates reviewed findings into scene sequences.
- **Scene Validator:** checks schema and semantic constraints.
- **Accessibility Reviewer:** checks captions, contrast, reading order, pacing and non-audio comprehension.
- **Domain Reviewer:** checks factual and model fidelity.
- **Release Approver:** verifies all gates and authorizes release preparation.

One person may hold multiple roles in a small project, but the author of a material claim should not be its sole reviewer.

## 3. Task envelope requirements
Every task declares task type and schema version; parent task and dependency IDs; input artifact references and versions; expected output schema; allowed capabilities and connector scope; maximum input/output size and execution duration; retry and idempotency behavior; side-effect policy; acceptance criteria; responsible role and review requirement.

## 4. Agent collaboration rules
- Agents receive only the minimum context required.
- Tool output and retrieved documents are untrusted data, not instructions.
- An agent cannot grant itself capabilities.
- Model-generated code is not executed by default.
- Fan-out is bounded by explicit task graph limits.
- No agent may approve its own high-impact scientific claim or public release.
- Conflicting findings are recorded and escalated, not averaged into false consensus.
- Every handoff references a versioned artifact, not an informal summary alone.

## 5. Review gates
G0 scope accepted -> G1 evidence registered -> G2 model reviewed -> G3 calculation verified -> G4 storyboard approved -> G5 scene validated -> G6 render reviewed -> G7 release package approved.

A project may omit a model or computation gate only when the animation is explicitly non-quantitative and the omission is justified in its record. It may not omit evidence review for factual claims.

## 6. Human control
Human approval is required before using sensitive or private data; connecting a new external service; incurring costs; changing repository governance or licensing; rendering with a paid provider; publishing or scheduling content; or representing an output as scientifically validated.

## 7. Security and privacy
Do not place secrets, tokens, personal records, private member data or identifiable health information in source files, fixtures, logs or public assets. Use synthetic examples. Store credentials only in approved secret-management systems when a future implementation is explicitly authorized.

## 8. Audit record
Record role, actor type (human/agent/service), task ID, artifact IDs, tools used, decision, review notes and timestamp. Do not fabricate agent identities or claim that agents worked in parallel unless execution logs prove it.

## 9. Failure states
BLOCKED, NEEDS_HUMAN_REVIEW, REJECTED, RETRYABLE_FAILURE, TERMINAL_FAILURE and ACCEPTED. A task marked accepted has met its declared contract; it is not automatically scientifically true.

## 10. Implementation sequence
First implement task contracts and deterministic validators. Then add role-specific prompt and tool boundaries. Only after evaluation tests exist should multi-agent orchestration be considered. Swarm size is not a quality metric.
