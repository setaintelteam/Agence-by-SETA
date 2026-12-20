# Sprint 043 — ATLAS Workspace Security & Controlled Project Operations

**Status:** implementation sprint opened; documentation-first, security requirements and verification planning.
**Parent:** Sprint 042 PR #112, branch `sprint-042/atlas-cross-platform-recovery-qualification`.
**Target branch:** `sprint-043/atlas-workspace-security-operations`.
**Execution constraints:** no new paid infrastructure; preserve existing architecture; no deployment, remote exposure, external dispatch, or live mutations.

## Objective

Prepare ATLAS for future multi-user project operations without prematurely converting the current process-local, read-only reference service into an unreviewed write system.

## Workstreams

### A. Baseline and traceability
- Inspect Sprint 042 exact head, current ATLAS service boundary, existing identity trust model and threat model.
- Reconcile the existing security requirements with the ATLAS project lifecycle.
- Keep current read-only API contract unchanged.

### B. Workspace and principal requirements
- Define authoritative principal and membership references.
- Separate authentication, membership, scoped permission, policy decision and human approval.
- Explicitly reject caller-supplied identity, role and owner assertions as authorization evidence.

### C. Controlled project operations
- Define a draft-to-commit lifecycle with canonical request digest, risk classification, approval, revalidation, optimistic revision check, idempotency, audit and reconciliation.
- Define risk tiers and minimum controls.
- Specify stop conditions and operator evidence.

### D. Audit and threat coverage
- Define minimal audit fields and secret-redaction requirements.
- Map negative cases for cross-workspace access, forged claims, approval replay, stale revision, duplicate request, revocation race and ambiguous outcomes.
- Identify release gates and residual risks.

### E. Documentation and release readiness
- Index architecture/runbook/plan/log.
- Update documentation checklist with evidence-based status.
- Record CI evidence only after the final branch head is observed.

## Deliverables

1. ATLAS Workspace Security & Controlled Operations 001.
2. ATLAS Controlled Change & Approval Runbook 001.
3. Sprint 043 plan and execution log.
4. Documentation index and completion checklist updates.
5. Exact-head hosted validation evidence, if CI can be triggered and observed.
6. Security requirements traceability matrix mapping each control to negative tests and release gates.

## Acceptance criteria

- Existing read-only API remains unchanged.
- No identity provider, write endpoint, approval UI, or live side effect is claimed.
- Every proposed operation is scoped to principal, workspace, resource, action, environment, constraints and validity.
- Approval binds to exact request digest and is rechecked immediately before commit.
- Unknown or stale trust evidence fails closed.
- Audit requirements exclude credentials and unnecessary personal data.
- Tests/CI evidence, if any, is tied to the final exact head.
- PR remains draft and unmerged for owner review.

## Explicit exclusions

No hosted multi-tenant service, production authentication, database migration, SF-001 implementation, repository write access, build/deploy workflow, agent dispatch, billing, new vendor, or paid infrastructure.

## Definition of done

Documentation and requirements are committed; any existing validation is observed on the exact final head; open implementation and human-review gates remain clearly labelled. A completed specification is not a completed security implementation.
