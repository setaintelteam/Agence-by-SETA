# Book Edition Review and Publication Governance 001

**Document ID:** SETA-BOOK-PUBLICATION-001  
**Version:** 1.0.0-draft  
**Status:** Governance proposal; approval workflow is not yet enforced by a deployed service.

## 1. Purpose

Define a repeatable process for authoring, reviewing, translating, accepting, correcting and withdrawing SETA book editions. A file in the repository is not automatically a reviewed or published book. Every status change must be supported by a traceable review record.

## 2. Edition lifecycle

Use these states consistently:

| State | Meaning | Minimum evidence |
|---|---|---|
| DRAFT | Work in progress | Author, version and scope identified |
| PROPOSED | Submitted for review | Complete draft, source/rights register, test assets where applicable |
| REVIEWED | Required reviews completed | Named reviewers, review scope, date, findings and dispositions |
| ACCEPTED | Authorized publication decision recorded | Approver distinct from author; all required gates satisfied |
| REJECTED | Not accepted | Reason, findings and revision path |
| SUPERSEDED | Replaced by a later edition | Replacement ID/version and retained history |
| ARCHIVED | No longer maintained | Reason, date, retention and access decision |

The ARK record schema has draft/proposed/reviewed/accepted/rejected/superseded/archived states. The schema alone does not enforce who may set a state or prove a review happened.

## 3. Required review roles

- **Author:** creates the work and discloses generated, adapted or externally sourced material.
- **Technical reviewer:** checks calculations, code, schemas, units, examples and test coverage.
- **Subject-matter reviewer:** checks domain-specific accuracy and limits.
- **Language reviewer:** checks translation fidelity, terminology, locale conventions and readability.
- **Accessibility reviewer:** checks structure, reading order, diagrams, alternative text, print and assistive-technology use.
- **Rights reviewer:** checks source permissions, license compatibility, attribution and quotation limits.
- **Approver:** records the release decision and must not be the sole author of the edition.

One person may hold more than one reviewer role only when competence and independence are documented. High-impact content requires qualified review appropriate to the domain. Medical, emergency, animal-care, legal, financial and safety-critical material must not be accepted on the basis of a general editorial review alone.

## 4. Review gates

### Gate A — completeness
- Edition ID, version, language, date and intended audience are stated.
- Learning objectives, prerequisites, scope and limitations are present.
- Examples, exercises, answer keys and test vectors are included where appropriate.
- No placeholder is represented as a completed chapter.

### Gate B — factual and technical integrity
- Claims are linked to sources or explicitly labeled as original reasoning, hypothesis, estimate or synthetic example.
- Equations, units, conversions, algorithms and code have reproducible tests where possible.
- Uncertainty, disagreement, missing evidence and known limitations are visible.
- Test evidence identifies exact commit, runtime and command.

### Gate C — rights and provenance
- Every external source has a source-register entry.
- License, public-domain status, permission or other rights basis is recorded and reviewed.
- Attribution and quotation limits are respected.
- No copyrighted book or proprietary training dataset is copied wholesale.
- Unresolved rights questions block acceptance.

### Gate D — language and accessibility
- Translations are checked by a qualified native-language reviewer with subject knowledge.
- Mathematical examples and test vectors remain equivalent across languages.
- Screen-reader structure, headings, tables, diagrams, print and readability are reviewed.
- An unavailable translation is shown as unavailable; an unreviewed translation is never silently substituted.

### Gate E — approval and release
- Required review findings are closed or explicitly accepted as limitations.
- Approver is identified and distinct from the author.
- Edition version, change summary, publication date and supersession relation are recorded.
- A release artifact and its source commit are identifiable.
- Rollback, correction and withdrawal contact/process are stated.

## 5. Source and rights register fields

For every source record:
- stable source ID;
- author, issuing organization or publisher;
- exact title and edition/version;
- publication or revision date;
- stable URL, DOI, ISBN or other identifier;
- access date;
- pinpoint chapter, section, page, table or figure;
- claims or passages supported;
- source type and evidence limitations;
- license/rights basis, permission reference or public-domain basis;
- attribution requirements and quotation restrictions;
- reviewer and review date;
- archive or snapshot reference where lawful and appropriate.

A source with unknown rights is not automatically reusable. Mark rights as UNKNOWN and block acceptance until resolved.

## 6. Translation governance

Each language edition is tracked independently:
1. NOT_STARTED
2. TRANSLATION_DRAFT
3. BILINGUAL_REVIEW
4. SUBJECT_REVIEW
5. ACCESSIBILITY_REVIEW
6. ACCEPTED

A translation must preserve equations, units, test-vector identifiers and uncertainty statements. Locale-specific examples may change only when their mathematical meaning and tests remain equivalent. The source edition's approval does not automatically approve a translation.

## 7. Review record

Every review record should contain:
- book ID and edition ID;
- exact version and source commit;
- reviewer identity or accountable organization;
- review role and relevant competence;
- review date and scope;
- checklist and test evidence;
- findings by severity;
- corrections requested and disposition;
- unresolved limitations;
- recommendation: accept, revise or reject;
- approver decision and date.

Do not store private credentials or unnecessary sensitive personal data in review records.

## 8. Correction, withdrawal and supersession

- Correct factual errors with a new version and a change note.
- Preserve previous versions and link them to the replacement.
- Mark unsafe or rights-infringing content for restricted access or withdrawal while review occurs.
- Record reason, date, responsible approver and affected editions.
- Publish a correction notice where readers may have relied on the earlier edition.
- Do not erase the audit history to hide an error.

## 9. Current implementation boundary

This document is a governance proposal. The repository does not yet enforce reviewer identity, approval authority, immutable audit, rights adjudication, automated takedown or public publication. ARK book records marked draft remain drafts. A schema-valid record is not proof that any review occurred.

## 10. Acceptance for this governance document

- [ ] Reviewed by project owner.
- [ ] Cross-checked against ARK record schema and status values.
- [ ] Reviewed for rights, privacy and accessibility implications.
- [ ] Implemented as a validated review-record schema and workflow.
- [ ] Tested against unauthorized status changes and incomplete review evidence.
