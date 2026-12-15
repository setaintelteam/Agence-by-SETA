# SETA Clinical Evaluation & Review Platform 001

**Status:** L1 — requirements and architecture draft  
**Version:** 0.1.0-draft  
**Owner:** SETA / Agence by SETA  
**Branch:** feature/seta-clinical-review-platform-001

## 1. Purpose
Provide a person-directed assessment workflow that prepares a structured, evidence-labelled report for optional review by an independently licensed clinician. Support an individual-first pilot and future multi-user service.

This is a software specification, not a clinical instrument, diagnosis, treatment service, provider network, or authorization to practice medicine. PFSA-001 and SSI-001 are developmental self-reflection frameworks until independently reviewed and validated for any intended clinical use.

## 2. Non-negotiable boundaries
1. **Self-assessment is not diagnosis.** The platform may organize answers and show completion status; it must not label a person clinically stable/unstable, diagnose, determine capacity, or predict involuntary commitment.
2. **AI is not the signing clinician.** AI may summarize source-labelled information and draft questions. It cannot sign, approve, attest, or impersonate a clinician.
3. **Independent clinician judgment.** A licensed clinician must establish the relationship, determine identity and location as appropriate, perform whatever interview/examination is clinically necessary, verify relevant facts, document limitations, and decide whether to sign.
4. **No guaranteed free doctor.** Free software, free assessment, sponsored review, insurance-covered care, and donated clinician time are distinct. Never advertise a free clinician API until a contract and service terms confirm it.
5. **State-aware practice.** Clinician eligibility, telehealth rules, prescribing, consent, record retention, and scope must be checked for the patient's physical location at the encounter. Initial launch gate: verify West Virginia requirements and any other launch states with qualified counsel/compliance support.
6. **Emergency routing.** This is not an emergency service and must not delay urgent care. Display locally appropriate emergency instructions and a clear path to 911/988 in the United States when indicated by user responses, with human-reviewed escalation design.
7. **Privacy by design.** Never place patient-identifiable health information, credentials, tokens, or encounter documents in public source control, issue trackers, analytics, or model training by default.

## 3. Users and roles
- **Participant:** completes self-assessment, reviews their answers, controls sharing, requests review, downloads records, and requests corrections.
- **Clinician:** verified professional account; sees only assigned/consented cases; conducts review; authors findings; signs or declines the report.
- **Clinical administrator:** manages clinician onboarding, state/service coverage, audit review, and policy; cannot sign in a clinician's name.
- **Platform administrator:** manages infrastructure and access; does not gain clinical authority.
- **AI preparation service:** least-privilege service that prepares a source-linked draft; no sign-off permission.

## 4. End-to-end workflow
1. Participant sees plain-language purpose, limitations, privacy notice, consent, and emergency notice.
2. Participant completes a versioned questionnaire. Each response is labelled self-reported with timestamp and instrument version.
3. Optional evidence is uploaded through secure private storage. Files receive malware scanning, content-type validation, access controls, retention metadata, and provenance labels.
4. A deterministic rules layer checks completeness and flags unanswered or contradictory fields without diagnosing.
5. AI may produce a draft summary and suggested follow-up questions. Each statement links to its source response or evidence item; uncertainty and missing data remain explicit.
6. Participant previews the packet and explicitly shares it with a selected clinical service.
7. A verified clinician accepts or declines. If accepted, the clinician confirms identity/location and conducts an appropriate encounter.
8. Clinician authors independent findings, assessment scope, limitations, recommendations, and follow-up. AI draft remains visibly separate.
9. Clinician signs the final immutable version using a compliant electronic-signature workflow. Corrections create an addendum/version; they do not overwrite the signed record.
10. Participant receives a copy and can revoke future access where legally and operationally permitted. Audit records retain only what applicable law and policy require.

## 5. Assessment framework
Initial modules may include:
- PFSA-001: physical maintenance, daily functioning, study/learning, community contribution, execution, recovery, and decision process.
- SSI-001: spiritual practice as self-described values/reflection; intuition and survival reasoning; evidence discrimination; pausing and consulting trusted people before consequential action.
- Optional functional history: sleep, routine, work/study, relationships/supports, stressors, and goals.

Record faith and spiritual practice respectfully as participant-reported context. Do not score religious belief as pathology or proof of supernatural instruction. Record unusual or compelling experiences neutrally in the participant's own words, distinguish interpretation from independently verified events, and assess immediate safety using clinician-approved protocols. Do not reward obedience to perceived external instructions.

No aggregate "mental stability" score, IQ score, fitness-for-duty score, or legal-capacity conclusion in v0.1. Domain-level completion and transparent task results may be shown only when their measurement properties and intended interpretation are documented.

## 6. Clinical report structure
- Document ID, version, created timestamp, instrument versions.
- Participant identity fields minimized to what the provider needs.
- Participant goals and reason for requesting review.
- Self-reported responses, clearly labelled.
- Supporting evidence inventory, source, date, and verification status.
- AI-prepared summary, labelled draft, with provenance links and limitations.
- Clinician identity, credentials, license jurisdiction/number verification reference, and encounter metadata.
- Clinician-authored history, observations, assessment, recommendations, and follow-up, within professional scope.
- Explicit scope and limitations; information not reviewed; telehealth constraints.
- Signature, signed timestamp, document hash, signature-provider transaction reference, and audit trail.
- Addenda and correction history.

## 7. Architecture
- Web client: accessible participant and clinician portals; responsive for iPad/mobile.
- Identity: separate participant and clinician authentication; strong MFA for clinicians; role- and attribute-based access.
- API: versioned REST/JSON endpoints; OpenAPI contract; FHIR R4 mapping for interoperability where appropriate.
- Questionnaire service: versioned instrument definitions and deterministic validation.
- Evidence service: encrypted object storage, short-lived signed URLs, malware scanning, retention and deletion workflows.
- AI preparation adapter: provider-neutral interface; no direct database access; redaction/minimization; structured outputs validated against schema.
- Clinical workflow service: case assignment, consent, encounter state machine, clinician review and sign-off.
- E-signature adapter: replaceable integration with identity verification, signer intent, tamper evidence, and legal review.
- Audit service: append-only event records, access logs, consent events, export logs, and signed-document version history.
- Notifications: minimal-content messages; no sensitive health details in email/SMS.
- Analytics: de-identified aggregate operational metrics only, subject to privacy review.

## 8. Provider and standards strategy
Use replaceable adapters rather than hard-coding one vendor:
- telehealth provider: scheduling, clinician roster, encounter launch, status, and permitted documents.
- credential verifier: authoritative license/credential checks and periodic revalidation.
- EHR/FHIR: optional FHIR R4 exchange with authorized systems.
- signature provider: clinician-controlled signing and validation.
- identity provider: participant and clinician authentication.

Candidate categories to evaluate: open-source EHR/telehealth foundations, clinician-network vendors, health-system integrations, and direct contracted clinician groups. No candidate is approved until its legal entity, clinician coverage, state availability, API terms, pricing, BAA, security posture, data location, subcontractors, and signature semantics are reviewed.

## 9. Data and security requirements
- Determine whether SETA is a HIPAA covered entity or business associate for each operating model; obtain counsel's determination.
- Execute BAAs with applicable vendors before PHI is exchanged.
- Encrypt in transit and at rest; manage keys separately; rotate credentials.
- Enforce least privilege, tenant isolation, MFA, secure session handling, rate limits, and audit logging.
- Keep production secrets and patient data out of GitHub. Use synthetic fixtures only in repository tests.
- Establish retention, legal hold, deletion, access/export, breach response, incident response, backup, and disaster recovery procedures.
- Complete threat model, privacy impact assessment, vendor risk assessment, and penetration/security testing before production.
- Do not claim HIPAA compliance solely because a vendor says it supports HIPAA or offers a BAA.

## 10. API outline (draft)
- POST /v1/participants — create participant profile with minimum necessary fields.
- POST /v1/consents — record versioned consent and sharing scope.
- POST /v1/assessments — create an assessment instance.
- PUT /v1/assessments/{id}/responses — save participant responses.
- POST /v1/assessments/{id}/prepare — request a labelled draft summary.
- POST /v1/review-requests — request clinician review after explicit sharing consent.
- POST /v1/review-requests/{id}/accept — clinician accepts assignment.
- POST /v1/encounters — create encounter metadata.
- POST /v1/clinical-reports/{id}/draft — clinician creates/edits report.
- POST /v1/clinical-reports/{id}/sign — clinician-only signing after re-authentication and signer-intent confirmation.
- POST /v1/clinical-reports/{id}/addenda — append correction/addendum.
- GET /v1/participants/{id}/records — participant-authorized record access/export.

All endpoints require authentication, authorization, validation, idempotency where appropriate, and audit events. Exact schemas and error contracts are a subsequent implementation task.

## 11. Maturity gates
- **L1 requirements:** this document reviewed.
- **L2 architecture:** threat model, data model, OpenAPI, consent model, and vendor decision records approved.
- **L3 prototype:** synthetic-data-only participant and clinician flows.
- **L4 tests:** authorization, consent, audit, signature, deletion, accessibility, and security tests pass.
- **L5 pilot:** contracted clinicians, approved jurisdictions, BAAs where required, privacy/security review, and documented operating procedures.
- **L6 production:** monitoring, incident response, support, clinical governance, and periodic compliance review operational.

No real patient onboarding before L5.

## 12. Initial delivery backlog
1. Review scope with a qualified clinical advisor and privacy/security counsel.
2. Define data classification and threat model.
3. Define PFSA/SSI instrument metadata and neutral response model; no diagnostic thresholds.
4. Draft OpenAPI and JSON Schemas for consent, assessment, review request, encounter, clinical report, signature event, and audit event.
5. Build synthetic-data-only prototype with separate participant and clinician roles.
6. Implement authorization and audit tests before document upload or AI processing.
7. Evaluate provider/vendor candidates and obtain written pricing, BAA, state coverage, and API terms.
8. Pilot only after all maturity gates are satisfied.

## 13. Decision log
- **D-001:** Support both personal-first and multi-user architecture; initial pilot remains synthetic-data only.
- **D-002:** Clinician signature is an independent professional act; no AI or platform-admin sign-off.
- **D-003:** No assumption of a free doctor API. Free assessment and paid/sponsored clinical review are separate offerings.
- **D-004:** No real PHI and synthetic fixtures only until legal/security readiness is verified.
