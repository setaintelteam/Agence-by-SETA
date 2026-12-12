# TIK.RED-001 — Consent-First Live Webcam Intelligence

**Status:** L1 requirements / L2 architecture proposal  
**Version:** 0.1.0  
**Owner:** SETA / Agence by SETA  
**Runtime target:** Agence Book-OS  
**Initial mode:** synthetic fixtures only; no live camera ingestion or payouts enabled

## 1. Purpose

Tik.red is a proposed, consent-first intelligence service that transforms authorized live video into bounded, non-identifying observations, research annotations, and human-reviewed work items. Agence Book-OS stores the operating procedures, schemas, model/skill manifests, arithmetic worksheets, policy rules, and provenance records. Agence orchestrates only approved operations.

Models may describe observable events; they must not claim to know a person's identity, intent, health, sexuality, or character from pixels. Outputs are hypotheses with confidence, uncertainty, and provenance—not facts about private life.

## 2. Scope and exclusions

Included:
- Public streams only where the publisher has granted the required processing rights, or private streams where every participant has informed, revocable consent.
- Non-identifying scene/object descriptions, aggregate occupancy estimates, environmental observations, and opt-in activity annotations.
- Human-reviewed, lawful, nonsexual jobs such as caption correction, accessibility review, event tagging, equipment checks, and research annotation.
- Arithmetic records for task completion, quality review, disclosed fees, participant compensation, and SETA VERA provenance references.
- Offline fixture playback and synthetic test data before live integration.

Excluded:
- Sexual activity, nudity, intimate imagery, sexual services, or sexual behavior classification, scoring, monetization, or task generation.
- Unpaid or coerced labor, including making access, safety, or payment conditional on sexual or intimate acts.
- Hidden cameras, covert capture, stalking, doxxing, or circumvention of platform access controls.
- Face recognition, identity matching, biometric identification, emotion inference, sensitive-trait inference, or person-level behavioral profiling.
- Assuming that a publicly viewable URL grants permission to record, analyze, store, train on, or redistribute footage.
- Autonomous publication, contacting people, financial transfers, or physical-world actions without explicit authorization.

## 3. Consent and source authorization

Every source requires a record of: source ID and URL/fixture ID; publisher or rights-holder and authorization evidence; permitted purposes, territory, retention, and redistribution limits; participant notice/consent status; allowed and prohibited operations; revocation contact and tested takedown path; review date and status.

Default-deny applies when authorization is missing, ambiguous, expired, or revoked. Public visibility alone is not authorization for processing or republication. Do not ingest streams whose terms prohibit automated access or analysis.

## 4. Intelligence pipeline

1. Source gate verifies authorization and current consent.
2. Ingest gate accepts approved protocols and bounded frame rates/resolutions; audio is off by default.
3. Privacy filter excludes intimate content and minimizes personal data before model processing.
4. Observation model emits allow-listed, non-sensitive scene/event labels with timestamp, source revision, model revision, confidence, and uncertainty.
5. Policy filter rejects prohibited labels, identity claims, sexual-content descriptions, and unsupported inferences.
6. Human review is required for consequential interpretations, public release, and task creation.
7. Task compiler creates nonsexual jobs with deliverables, effort, compensation, deadlines, and appeal route disclosed before acceptance.
8. Ledger writer records task and settlement events only after verified completion and authorized approval.
9. Retention controller deletes raw frames under source-specific schedules and preserves only minimum authorized derived records.
10. Audit records policy version, source authorization, model/skill versions, reviewer decision, and integrity digest.

## 5. Model and skill contracts

Model adapters are provider-neutral and pinned to immutable revisions. A model may suggest labels but cannot authorize sources, change consent, create payments, or execute jobs.

Each skill declares inputs/outputs, network access, data classes, side effects, retention, dependencies, license, tests, and risk. Untrusted footage, captions, prompts, and model output cannot expand permissions.

Proposed skills: tikred.source-authorization-check; tikred.frame-minimizer; tikred.nonidentifying-scene-observer; tikred.prohibited-content-gate; tikred.human-review-queue; tikred.nonsexual-task-compiler; tikred.compensation-calculator; tikred.provenance-recorder; tikred.retention-enforcer. All begin as specifications; no live execution is implied.

## 6. Jobs and compensation

Tik.red is not a sexual-services marketplace. Sexual or intimate activity is outside product scope and must never be a job category, eligibility condition, reward signal, or source of platform revenue.

For every permitted nonsexual job, show task scope, expected effort, gross compensation, any platform fee, net participant payment, payment timing, cancellation terms, and dispute route before acceptance. Do not describe unpaid work as a job. Do not create tasks from footage of a person without their authorization and any required consent.

A SETA VERA allocation, royalty, or platform fee may be recorded only when its basis is disclosed in advance, lawful, contractually authorized, and auditable. It must not be deducted from compensation already promised to a worker without clear prior agreement. No monetary value, token, exchange rate, wallet, or settlement capability is assumed here.

## 7. SETA VERA accounting and provenance

Separate event types: source authorization granted/amended/expired/revoked; processing run started/stopped/rejected; observation accepted/corrected/deleted; task published/accepted/completed/disputed/cancelled; compensation calculated/approved/settled; disclosed platform fee or SETA VERA allocation assessed/settled; retention action and deletion receipt.

Each event references a canonical event ID, timestamp, actor/authority, policy version, input/output digests, and predecessor event where applicable. A digest chain is tamper-evident only when anchored and independently verified; it does not prove truth, consent, or payment. Live SETA VERA integration remains pending.

## 8. Security and privacy

- Audio off by default; no face crops, identity embeddings, or persistent raw-video archive by default.
- Encrypt data in transit and at rest with reviewed cryptography and managed keys.
- Enforce source/tenant isolation, least privilege, expiring capabilities, rate limits, and egress restrictions.
- Keep secrets out of books, prompts, logs, and Git.
- Separate model inference from policy enforcement and payment authorization.
- Provide consent withdrawal, source takedown, correction, deletion, and appeal workflows.
- Log access to footage and derived data using minimum necessary metadata.
- Test prompt injection, malicious streams, re-identification, retention, and permission escalation.
- Do not claim the system is unhackable; target defense in depth, detection, containment, and recovery.

## 9. Book-OS package layout

Proposed package: books/tik-red/
- book.yaml — identity, version, dependencies, and maturity.
- chapters/ — scope/consent, ingestion, observation/uncertainty, jobs/compensation, and provenance.
- policies/ — source authorization, privacy/retention, nonsexual-work-only.
- schemas/ — source, observation, task, settlement, and audit contracts.
- examples/ — synthetic footage metadata and non-production fixtures.
- tests/ — consent, privacy, prohibited-content, compensation, and replay tests.

This repository change establishes the architecture document only. Package files, schemas, runtime adapters, and tests remain future work.

## 10. Delivery sprints

**Sprint A — documentation and threat model:** review consent, licensing, labor, privacy, and retention; define source, observation, task, compensation, and provenance schemas; create synthetic fixtures and non-goal tests.

**Sprint B — offline prototype:** implement deterministic source-policy evaluation; synthetic observation replay with allow-listed labels; nonsexual task compiler and compensation arithmetic; human-review queue and deletion/withdrawal simulations.

**Sprint C — security and verification:** adversarial prompt/stream tests, data-minimization and access-control tests; verify ledger arithmetic and replay invariants; independent privacy/security review.

**Sprint D — controlled-pilot readiness:** confirm rights, consent, worker classification, payment obligations, terms, and jurisdiction-specific review. Integrate a live source only after authorization and explicit approval. Keep external actions and real payments disabled until separately approved.

## 11. Acceptance criteria

- Missing, expired, or revoked source authorization blocks ingestion.
- Synthetic tests prove prohibited sexual/intimate labels and tasks cannot be emitted.
- No face recognition, identity matching, or sensitive-trait inference path exists.
- Every task shows scope and compensation before acceptance; unpaid work cannot be represented as paid work.
- SETA VERA allocation is optional, disclosed, authorized, and separate from worker compensation.
- Model output cannot bypass policy, human review, retention, or payment gates.
- Raw-footage retention is bounded and deletion is testable.
- Accepted observations and ledger events trace to source, model, policy, and reviewer versions.
- Documentation distinguishes specification, implementation, test, integration, and deployment maturity.

## 12. Current maturity

**L1:** requirements documented. **L2:** logical architecture proposed. **L3–L6:** not established. No live webcam is connected, no footage is being analyzed, no job marketplace is deployed, no payment is made, and no SETA VERA transaction is claimed.
