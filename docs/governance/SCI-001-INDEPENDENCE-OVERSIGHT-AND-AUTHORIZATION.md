# SCI-001 — Independence, Oversight, and Authorization

**Status:** Proposed governance baseline — L1  
**Applies to:** SCI-001 institutional work and SCI-linked Agence workflows

## 1. Independence model

SCI is designed as an independent private institution, not an internal operational branch of SREEK Forces or Agence. SETA may be its founder, sponsor, or technical ecosystem partner, but SCI's governing oversight must be able to review, pause, reject, or disclose work regardless of commercial or founder preference.

Before representing SCI as a legally constituted independent entity, obtain appropriate legal advice and complete the required formation, governance, tax, insurance, and jurisdictional steps. Until then, use the designation **proposed independent institution**.

## 2. Oversight structure

The proposed structure has four distinct functions:

1. **Governing Board:** approves institutional strategy, budget, risk appetite, executive accountability, and annual transparency reporting.
2. **Ethics, Rights & Privacy Committee:** reviews sensitive-data use, human participation, privacy impact, conflicts, and foreseeable harms; may pause work pending review.
3. **Scientific Methods Council:** reviews study design, simulation validity, statistical methods, reproducibility, and claims of scientific significance.
4. **Security & Audit Function:** reviews access controls, threat models, incident records, evidence integrity, and authorization logs.

Members must disclose conflicts. High-impact decisions require documented recusals where appropriate. Oversight membership and independence criteria should be published when appointments are real.

## 3. Authorization tiers

| Tier | Activity | Minimum gate |
|---|---|---|
| A0 | Desk research using public information | Source recording, terms compliance, analyst review |
| A1 | Use of licensed, consented, or partner-authorized datasets | Documented rights, purpose limitation, privacy/security review |
| A2 | Synthetic simulations and offline test fixtures | Test-only labeling, model limitations, reproducibility |
| A3 | Sensitive personal, health, biometric, or confidential data | Legal basis, data minimization, privacy impact review, restricted access, retention plan, committee approval |
| A4 | Human/animal research, clinical or regulated work | Applicable ethics board, regulatory, biosafety, animal-care, and institutional approvals before activity |
| A5 | External action affecting people, systems, property, money, or infrastructure | Competent external authority, task-specific human approval, verified adapter, rollback/incident plan |

No tier authorizes unlawful collection or action. Higher tiers do not inherit approval automatically from lower tiers. The default for any unclear authority, missing consent, or ambiguous data right is **do not collect / do not execute**.

## 4. Separation of duties

- Analysts may propose collection or analysis but may not approve their own sensitive-data access.
- System operators may not grant themselves privileges.
- The party authorizing an external action must be distinct from the automated agent proposing it.
- A model-generated assessment is not an approval.
- A partner relationship or shared SETA identity does not imply permission to access partner systems.
- Emergency claims do not bypass authorization; immediate safety referrals should go to the competent emergency authority.

## 5. Data protection

All data must have an identified source, authorization basis, purpose, sensitivity label, owner, retention period, and deletion/correction path. Collect the minimum necessary. Do not store credentials, raw access tokens, or unnecessary personal identifiers in the repository, task payloads, test fixtures, or ordinary logs.

Use synthetic fixtures in public repository tests. Real sensitive data belongs only in an approved access-controlled environment after review. Public-source material must still respect copyright, terms of service, privacy, and applicable law.

## 6. Discretion and public accountability

SCI may protect source identities, security details, confidential partner material, and unpublished analysis when there is a legitimate reason and lawful basis. It must not use "quiet leadership" or confidentiality as a rationale for unlawful surveillance, manipulation, unreviewable power, or concealing institutional wrongdoing.

Publish methods, aggregate performance, material corrections, conflicts, and accountability information. Disclose urgent public-safety findings through responsible channels with appropriate verification and review.

## 7. Stop-work triggers

Pause the activity and notify the appropriate oversight owner when:
- source authorization or data rights cannot be established;
- a request expands beyond its approved purpose or scope;
- evidence appears manipulated or provenance is lost;
- a proposed method creates foreseeable unlawful or disproportionate harm;
- an assessment rests on a single uncorroborated claim with high-impact consequences;
- a simulation is being presented as real-world validation;
- an agent attempts an external action without required human authorization;
- a conflict of interest compromises independent review;
- a security incident or sensitive-data exposure is suspected.

Record the stop decision, reason, affected records, containment, and conditions for resumption.

## 8. Audit record

For each restricted or consequential activity, retain:
- activity and case identifiers;
- accountable owner and approving authority;
- purpose, scope, and data categories;
- source authorization and consent/rights reference;
- risk and privacy review;
- policy version and decision;
- dates, access events, and disposition;
- incident, correction, and deletion records.

This is a proposed policy, not a claim that an oversight body or control system is already operational.
