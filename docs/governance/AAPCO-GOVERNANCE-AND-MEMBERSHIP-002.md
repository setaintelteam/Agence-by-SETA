# AAPCO Governance, Membership, Authority and Succession

- **Identifier:** AAPCO-002
- **Version:** 0.1.0
- **Status:** Proposed governance baseline; subject to review
- **Parent project:** Agence by SETA
- **Related documents:** AAPCO-CHARTER-001.md; AAPCO-OMEGA-PRINCIPLE-001.md; AAPCO-CONTINUITY-ARCHITECTURE-001.md
- **Maturity:** L1 — documented policy proposal
- **Scope:** Voluntary participation, internal project governance, documentation, and future planning

## 1. Purpose

This document defines a proportionate governance model for the proposed Agence Aerospace Personal Protective Continuity Organization (AAPCO). It establishes membership principles, role boundaries, decision processes, records, review, dispute handling, and succession planning.

This document does not create a legal entity, confer public authority, establish an emergency service, create employment, promise compensation, or authorize spending, deployment, surveillance, intervention, or access to another person's accounts or property.

## 2. Governance principles

1. **Human dignity and safety:** No organizational objective takes priority over a person's safety, rights, or informed choice.
2. **Voluntary participation:** Membership and every activity are voluntary. A person may decline or leave without retaliation.
3. **Limited authority:** Roles receive only the authority necessary for their documented responsibilities.
4. **Separation of duties:** Where practical, proposal, approval, execution, and review are not all assigned to one person for consequential decisions.
5. **Transparency:** Decisions, assumptions, owners, and status are recorded in accessible project documentation, excluding protected personal or security-sensitive information.
6. **Evidence-based claims:** Plans, prototypes, tests, and operational capabilities are labeled distinctly.
7. **Privacy by design:** Collect the minimum personal information needed; restrict access and define retention.
8. **Peaceful and lawful conduct:** AAPCO is not a coercive, enforcement, intelligence, or paramilitary organization.
9. **Reversibility:** Permissions and delegated responsibilities can be paused, reviewed, or withdrawn.
10. **Continuity:** Records and responsibilities should remain understandable and recoverable when people or systems become unavailable.

## 3. Membership

### 3.1 Participation categories

- **Contributor:** Voluntarily contributes research, writing, review, design, or software work within an agreed task.
- **Reviewer:** Checks documents, evidence, accessibility, safety, or implementation claims and records findings.
- **Project steward:** Coordinates a defined workstream, maintains its backlog, and reports status.
- **Coordinator:** Maintains cross-workstream alignment and prepares proposals for review.
- **Advisor:** Provides bounded, non-binding subject-matter input within their actual competence.
- **Observer:** May review approved materials but has no approval or execution authority.

These are project roles, not professional credentials, legal offices, ranks, or guarantees of employment.

### 3.2 Membership requirements

Participation requires:
- clear understanding of the voluntary and proposed nature of AAPCO;
- agreement to the governing principles and relevant safety rules;
- a defined scope of work and named point of contact;
- use of approved access controls and information-handling practices;
- disclosure of relevant conflicts of interest.

Do not place passwords, recovery codes, identity documents, financial account numbers, or unnecessary sensitive personal information in membership records or repository files.

### 3.3 Minors and vulnerable participants

Any future participation involving minors or people requiring additional safeguards must be separately assessed before it is offered. Appropriate guardian involvement, safeguarding policies, privacy protections, and applicable legal requirements must be addressed first. No such program is authorized by this document.

### 3.4 Leaving or pausing membership

A participant may pause or end participation at any time. Project access should be adjusted promptly and respectfully. Return or transfer of organization-owned materials must follow a documented, lawful process. Personal accounts and personal property remain under the individual's control.

## 4. Roles and responsibility boundaries

| Role | May do | Must not do solely by virtue of role |
|---|---|---|
| Contributor | Complete assigned tasks; propose changes | Approve own consequential work where independent review is required |
| Reviewer | Record findings and recommend acceptance or revision | Claim certification or authority not actually held |
| Project steward | Coordinate scope, backlog, and status | Expand scope, spend funds, or deploy without approval |
| Coordinator | Convene reviews and prepare decisions | Override safety objections or grant themselves unlimited authority |
| Advisor | Offer bounded advice and disclose limitations | Present advice as a formal certification without credentials and authority |
| Repository maintainer | Manage approved repository changes and access | Merge protected branches or change release policy outside delegated permission |
| Project owner / sponsor | Set priorities and approve documented project scope | Override law, consent, platform controls, or safety requirements |

A person may hold multiple roles in a small project, but consequential changes should receive independent review whenever practical.

## 5. Decision classes and approval

### Class A — Routine documentation
Examples: typo fixes, formatting, link corrections, non-substantive clarifications.
- May be prepared by a contributor.
- Reviewed under the repository's normal review process.
- Record the change in Git history.

### Class B — Scope or policy changes
Examples: new workstream, membership policy, data retention, access model, or change to the charter.
- Requires a written proposal with rationale, impact, risks, owner, and rollback plan.
- Requires review by the project owner or explicitly delegated coordinator.
- Material policy changes require recorded approval before being treated as adopted.

### Class C — Sensitive or consequential changes
Examples: processing personal data, external integrations, public representation, physical-world activity, security controls, spending, or production deployment.
- Requires a separate written scope and explicit authorization from the accountable owner.
- Requires appropriate legal, privacy, technical, and safety review for the domain.
- Must not proceed on implied consent or silence.
- Must identify stop conditions, responsible parties, and an incident/rollback path.

### Class D — Prohibited under this baseline
Coercion, threats, vigilantism, unauthorized access, impersonation, unsafe demonstrations, weapons activity, unlicensed emergency response, or actions that violate law or individual rights are not AAPCO activities and are not authorized by this governance document.

## 6. Decision record

Every Class B or Class C proposal must record:
- decision ID and date;
- proposer and accountable owner;
- problem and intended outcome;
- options considered;
- evidence and unresolved assumptions;
- affected people, systems, and data;
- safety, privacy, legal, and resource impacts;
- reviewer comments;
- approval, rejection, or deferral and rationale;
- implementation owner and review date;
- rollback or stop conditions.

A decision record documents project governance; it is not a substitute for any legally required consent, permit, contract, or professional review.

## 7. Disagreement, objections, and appeals

1. Record material disagreement respectfully and distinguish fact, interpretation, and preference.
2. A participant may raise a safety, privacy, legality, or consent objection without retaliation.
3. Pause the affected work while a credible safety or rights concern is assessed.
4. The accountable owner documents the response and any revised safeguards.
5. If the concern remains unresolved, defer the work or seek an appropriately qualified independent reviewer.
6. No person is required to participate while an objection is unresolved.

## 8. Conflicts of interest and compensation

Disclose relevant financial, personal, organizational, or vendor interests before a decision. A conflicted participant should not be the sole approver of the affected decision.

This document does not promise wages, bonuses, equity, grants, equipment, reimbursement, or other benefits. Any future compensation or purchase arrangement requires a separate written agreement, budget approval, and applicable legal and tax review.

## 9. Information governance

- Store public project documentation in the repository.
- Keep personal, confidential, and security-sensitive records out of public Git history.
- Use least-privilege access and individual accounts; never share credentials.
- Use approved secret storage for credentials and keys; rotate exposed credentials.
- Define retention and deletion expectations before collecting personal data.
- Maintain backups and test restoration.
- Record access changes and material incidents without exposing secrets.
- Treat a local network and offline device as systems requiring security controls, not automatically trusted environments.

## 10. Succession and continuity

If a role holder becomes unavailable:
1. Pause decisions that require that person's authority.
2. Preserve the last verified project records and repository state.
3. Identify whether a previously documented delegate exists.
4. If no delegate exists, appoint an interim coordinator only through an explicit, recorded decision by the authorized project owner or sponsor.
5. Limit interim authority to maintaining records, access safety, and already approved work.
6. Review the appointment and transfer of responsibilities when the original role holder returns or a formal successor is selected.

No automatic transfer of personal accounts, private credentials, property, legal authority, or identity is permitted. Succession transfers project responsibilities only where the relevant owner has authorized it.

## 11. Review and amendment

Review this document at least annually, after a material incident, or when the organizational scope changes. Proposed amendments must include a change summary, rationale, impacts, reviewers, and approval record. Keep prior versions in Git history.

## 12. Current status and adoption

This is a proposed governance baseline for repository planning. It is not evidence that AAPCO has members, officers, a legal registration, an operating service, or adopted policies outside this repository. Adoption requires explicit review and approval by the appropriate project owner and, where applicable, the relevant legal entity.

**Guiding rule:** Authority is scoped, recorded, reviewable, and subordinate to human safety, consent, and law.
