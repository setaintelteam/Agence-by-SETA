# SETA Genetics — SG-002 Intellectual Property & Genetics Registry

**Version:** 1.0  
**Prepared:** 2026-12-29  
**Status:** Draft registry specification and empty working registers  
**Parent:** SG-001 Founding Decision & Enterprise Documentation Package  
**Repository workstream:** Documentation-only  
**Operating boundary:** Desk-based records and rights research only; no regulated material handling or activity is authorized.

> **Important:** This package is an internal documentation framework, not legal advice, a genetic identification, a laboratory result, a trademark clearance opinion, a permit, an executed assignment, or proof of ownership. All records begin as unverified unless evidence is attached and reviewed. No cultivar identity, lineage, breeder permission, ownership, commercial availability, or regulatory status is represented as established.

## 1. Purpose and control objectives

SG-002 establishes one auditable system for tracking:

1. SETA-created intellectual property and its authorship/ownership evidence.
2. Third-party breeder assets and the source of each ownership claim.
3. Written licenses, assignments, restrictions, territories, terms, and sublicensing rights.
4. Proposed cultivar concepts, identity evidence, provenance, and unknowns.
5. Brand names, logos, artwork, domains, and trademark clearance work.
6. Independent laboratory reports and the precise scope of each result.
7. Producer/counterparty qualification and authorization status.
8. Royalties, invoices, payments, and contract-linked accounting references.
9. Review history, approvals, exceptions, and changes.

The registry is a recordkeeping system. Entry into a register does not create ownership, establish a right, authorize possession or handling, or make a proposed asset commercially available.

## 2. Status vocabulary

Use only the following controlled statuses. Record the evidence reference and reviewer whenever a status changes.

| Status | Meaning |
|---|---|
| PROPOSED | Working idea or unconfirmed assertion. |
| UNVERIFIED | Information received but not independently checked. |
| DOCUMENTED | A source record is retained and linked; the claim itself may still be disputed. |
| REVIEW_PENDING | Required review or evidence is outstanding. |
| INDEPENDENTLY_VERIFIED | A qualified independent source verified the specific claim using a recorded method and scope. |
| RIGHTS_CONFIRMED | Ownership or permission is supported by reviewed legal/contract evidence for the stated scope. |
| RESTRICTED | Use is limited by contract, law, confidentiality, or another recorded condition. |
| DISPUTED | A credible conflict or competing claim exists; suspend reliance pending resolution. |
| EXPIRED | A time-limited right or record has expired. |
| REVOKED | A right or permission was withdrawn under a recorded authority/process. |
| SUPERSEDED | Replaced by a newer controlled record; preserve the historical version. |
| REJECTED | Reviewed and not accepted, with reason recorded. |

**Important distinction:** DOCUMENTED is not the same as INDEPENDENTLY_VERIFIED. INDEPENDENTLY_VERIFIED is not the same as RIGHTS_CONFIRMED. Each status applies only to the exact claim, asset, scope, and date reviewed.

## 3. Registry architecture

Maintain separate registers connected by stable IDs:

| Register | ID prefix | Purpose |
|---|---|---|
| Asset and IP register | IP | Original SETA and third-party IP inventory |
| Cultivar concept register | CV | Proposed cultivar concepts and identity status |
| Provenance evidence register | PR | Source, custody, lineage claims, and supporting records |
| Rights and license register | RL | Assignments, licenses, permissions, restrictions |
| Contributor and breeder register | BR | Identity, authority, contribution, and contact controls |
| Trademark and brand register | TM | Names, marks, clearance research, filing status |
| Laboratory evidence register | LAB | Independent report metadata and scope |
| Producer qualification register | PQ | Counterparty diligence and authorization gates |
| Royalty and transaction register | FIN | Contract-linked calculations and accounting references |
| Decision and exception register | DEC | Reviews, approvals, conflicts, and corrective actions |

Never use a name alone as a unique identifier. IDs must remain stable when names or descriptions change.

## 4. Initial cultivar concept records

The following are the four working concepts supplied for the project. They remain PROPOSED. These entries do not confirm that a corresponding cultivar exists or that SETA owns, controls, or may use any genetics or name.

### CV-LCR-001 — Laughing CRazy Crayzay

| Field | Initial entry |
|---|---|
| Record ID | CV-LCR-001 |
| Working name | Laughing CRazy Crayzay |
| Name status | PROPOSED |
| Genetic identity | UNVERIFIED — no identity evidence recorded |
| Breeder / originator | Unknown / not yet documented |
| Source and provenance | Unknown / not yet documented |
| Lineage | Unknown; no lineage claim accepted |
| Ownership / rights | UNVERIFIED |
| Trademark clearance | Not searched / not cleared |
| Commercial authorization | None established |
| Next action | Identify source of the concept and determine whether any third-party rights are implicated |

### CV-MAP-002 — Mark & Paul

| Field | Initial entry |
|---|---|
| Record ID | CV-MAP-002 |
| Working name | Mark & Paul |
| Name status | PROPOSED |
| Genetic identity | UNVERIFIED — no identity evidence recorded |
| Breeder / originator | Unknown / not yet documented |
| Source and provenance | Unknown / not yet documented |
| Lineage | Unknown; no lineage claim accepted |
| Ownership / rights | UNVERIFIED |
| Trademark clearance | Not searched / not cleared |
| Commercial authorization | None established |
| Next action | Identify source of the concept and determine whether any third-party rights are implicated |

### CV-DAV-003 — David / Dave It Down

| Field | Initial entry |
|---|---|
| Record ID | CV-DAV-003 |
| Working name | David / Dave It Down |
| Name status | PROPOSED |
| Genetic identity | UNVERIFIED — no identity evidence recorded |
| Breeder / originator | Unknown / not yet documented |
| Source and provenance | Unknown / not yet documented |
| Lineage | Unknown; no lineage claim accepted |
| Ownership / rights | UNVERIFIED |
| Trademark clearance | Not searched / not cleared |
| Commercial authorization | None established |
| Next action | Identify source of the concept and determine whether any third-party rights are implicated |

### CV-CSU-004 — Crying Sueda

| Field | Initial entry |
|---|---|
| Record ID | CV-CSU-004 |
| Working name | Crying Sueda |
| Name status | PROPOSED |
| Genetic identity | UNVERIFIED — no identity evidence recorded |
| Breeder / originator | Unknown / not yet documented |
| Source and provenance | Unknown / not yet documented |
| Lineage | Unknown; no lineage claim accepted |
| Ownership / rights | UNVERIFIED |
| Trademark clearance | Not searched / not cleared |
| Commercial authorization | None established |
| Next action | Identify source of the concept and determine whether any third-party rights are implicated |

## 5. Asset and IP register template

Create one record per distinct asset. Separate a brand name from a logo, written work, database, software component, photograph, genetic material, and any associated rights.

| Field | Required content |
|---|---|
| Asset ID | IP-YYYY-NNN |
| Asset name / description | Precise identification; avoid broad labels |
| Asset type | Text, artwork, mark, software, database, data, contract right, other |
| Creator / contributor | Legal name or controlled contributor ID |
| Creation date | Known date or explicitly unknown |
| Creation evidence | Source file, dated commit, work log, signed statement |
| Current claimed owner | Person/entity or unknown |
| Ownership basis | Authorship, assignment, employment agreement, license, other |
| Supporting instrument | Exact agreement ID, date, parties, and version |
| Third-party elements | Identify and link all external components |
| License status | None, proposed, executed, expired, disputed, or restricted |
| Permitted use | Exact scope, media, territory, purpose, and term |
| Restrictions | Attribution, modification, sublicensing, confidentiality, field-of-use |
| Registration status | Not applicable, not filed, pending, registered, refused, expired |
| Evidence links | Controlled repository paths or secure record references |
| Reviewer / review date | Named reviewer and date |
| Status | Controlled status from Section 2 |

### Minimum acceptance rule

Do not mark an asset RIGHTS_CONFIRMED until the ownership chain or license authority has been reviewed for the precise right being relied upon. A contributor's participation, a social-media post, a draft, a payment, or possession of a file does not automatically prove ownership of all rights.

## 6. Breeder, contributor, and authority register

Use BR-YYYY-NNN identifiers. Collect only information necessary for rights verification and contract administration.

Required fields:

- Contributor/breeder ID and legal name.
- Business/entity name, if applicable.
- Authorized representative and evidence of authority.
- Contact details stored in an access-controlled location.
- Claimed role: breeder, originator, author, designer, licensor, assignee, laboratory, producer, or other.
- Exact asset(s) connected to the person/entity.
- Evidence supporting the role and ownership claim.
- Conflicting claims or restrictions.
- Agreement references and effective dates.
- Identity/authority review status and reviewer.
- Data retention and access restrictions.

Do not publish private identity documents, signatures, personal addresses, or sensitive contact information in public repository files. Keep confidential evidence in an appropriately access-controlled system and store only a non-sensitive reference in this registry.

## 7. Provenance and evidence protocol

Every provenance claim must be atomic: one claim, one source, one date, one reviewer, and one status.

### 7.1 Provenance record fields

| Field | Required content |
|---|---|
| Evidence ID | PR-YYYY-NNN |
| Related cultivar / asset ID | CV or IP identifier |
| Claim type | Source, breeder, lineage, identity, transfer, sample, or other |
| Exact claim | Neutral wording; quote only when necessary |
| Source party | Identified party or unknown |
| Source document | File title, date, issuer, and secure reference |
| Evidence date | Date created or received |
| Method | How the evidence was obtained or checked |
| Chain-of-custody relevance | Applicable / not applicable, with reason |
| Limitations | Missing links, uncertainty, scope, conflicts |
| Reviewer | Person and review date |
| Status | Controlled status |
| Supersedes / related IDs | Preserve historical relationships |

### 7.2 Evidence hierarchy and cautions

Potential evidence may include signed agreements, dated original records, breeder records, authenticated transfer documents, laboratory reports, official registrations, and independently corroborated records. The weight of evidence depends on the claim and the applicable law.

A label, photograph, online listing, verbal statement, social-media post, or matching name is not by itself conclusive proof of genetic identity, lineage, breeder authority, or ownership.

Do not reconstruct missing lineage as fact. Record unknowns explicitly. Preserve contradictory evidence rather than silently replacing it.

### 7.3 Chain-of-custody boundary

This project phase is desk-based. It does not authorize sample collection, possession, transfer, shipment, storage, testing, propagation, or handling of regulated material. If a future lawful project requires physical samples, a separate legal and operational plan must first establish permissions, qualified counterparties, custody roles, transport requirements, safety controls, and applicable permits. No sample workflow is approved by this document.

## 8. Rights and license register

Use RL-YYYY-NNN for each executed or proposed rights instrument.

Required fields:

- Instrument ID, title, version, and status.
- Parties and verified signatory authority.
- Asset IDs covered.
- Right granted or assigned, stated precisely.
- Exclusive/non-exclusive status.
- Purpose, field of use, territory, media, and term.
- Effective date, expiry, renewal, and termination.
- Compensation, royalty basis, reporting, and audit provisions.
- Sublicensing and assignment rights.
- Quality control and approved claims, where relevant.
- Confidentiality, data, and publication obligations.
- Restrictions and regulatory conditions.
- Governing law and dispute provisions as reviewed by counsel.
- Signed copy reference and execution evidence.
- Reviewer, review date, and next review date.

**No rights by implication:** Do not infer permission from a conversation, introduction, sample description, payment, informal collaboration, or the inclusion of a name in this repository. Obtain a properly authorized written instrument reviewed for the intended activity.

## 9. Trademark and brand clearance worksheet

Use TM-YYYY-NNN for each proposed mark. Initial marks for future review include SETA GENETICS and the four working names listed in Section 4.

For every search, record:

1. Exact mark and meaningful variations searched.
2. Relevant goods/services description and likely classes, to be determined with counsel.
3. Search platform and URL.
4. Search date and searcher.
5. Exact queries and filters.
6. Potentially similar marks and their status.
7. Related common-law uses, marketplace uses, domains, and industry uses.
8. Similarity and conflict notes.
9. Counsel's written assessment, if obtained.
10. Decision: not searched, search incomplete, potential conflict, counsel review pending, cleared for specified use, filed, registered, refused, or abandoned.

A search result is not a legal clearance opinion. Entity-name availability is not trademark clearance. A filing is not a registration. Do not use ® unless the mark is registered for the relevant goods/services and counsel confirms the use is proper. Do not imply government endorsement or certification.

## 10. Independent laboratory evidence register

Use LAB-YYYY-NNN. Record reports only when a lawful, properly authorized testing arrangement exists.

Minimum metadata:

- Laboratory legal name and location.
- Relevant accreditation and scope, where applicable.
- Report number, issue date, and authorized signatory.
- Sample identifier as supplied by the authorized submitting party.
- Collection, receipt, and testing dates.
- Method and version.
- Analytes or attributes actually tested.
- Result units, detection/quantification limits, and uncertainty where reported.
- Chain-of-custody and sample identity limitations.
- Deviations, qualifiers, and report amendments.
- Exact claim the report can support and claims it cannot support.
- Secure report reference, reviewer, and review date.

A chemical profile is not automatically a genetic identity test. A laboratory result applies only to the sample and method described in the report. Do not generalize a result to a cultivar, batch, product, or future sample without a valid evidentiary basis.

## 11. Producer and counterparty qualification register

Use PQ-YYYY-NNN. A counterparty is not approved merely because a record has been created.

Review, as applicable to the proposed lawful relationship:

- Legal entity identity and good standing.
- Authorized representatives.
- Exact licenses and permits for the proposed activity, jurisdiction, and time period.
- Regulatory status and relevant enforcement disclosures.
- Insurance and risk-management controls.
- Quality, testing, traceability, recall, and complaint processes.
- Advertising, labeling, and claims controls.
- Contractual authority to use the proposed marks or IP.
- Conflicts, restrictions, and unresolved concerns.
- Independent counsel review and approval record.

Allowed decision outcomes: NOT ASSESSED, REVIEW PENDING, QUALIFIED FOR SPECIFIED SCOPE, REJECTED, SUSPENDED, or EXPIRED. State the exact scope and validity period. Qualification is not a government endorsement and does not replace the counterparty's own compliance obligations.

## 12. Royalty and transaction ledger

Use FIN-YYYY-NNN. Each entry must link to an executed contract and an accounting source.

Fields:

- Transaction ID and date.
- Contract/license ID.
- Paying and receiving legal entities.
- Asset IDs and licensed scope.
- Fee type and calculation basis.
- Reporting period and gross/net definitions.
- Currency, amount, tax treatment, and supporting invoice.
- Payment status and reconciliation reference.
- Adjustments, credits, refunds, or disputes.
- Reviewer and approval evidence.

Do not record projected income as earned revenue. Do not solicit or hold funds under draft agreements. SETA must not act as an escrow agent, payment intermediary, or custodian without appropriate legal authority and approvals.

## 13. Review gates and release controls

No asset may advance to commercial licensing solely because a registry row is complete.

| Gate | Required evidence | Release decision |
|---|---|---|
| G0 — Intake | Unique ID, source of proposal, unknowns recorded | Accept for desk review |
| G1 — Identity/provenance | Claim-specific records and gaps assessed | Documented status only |
| G2 — Rights | Ownership chain or written license authority reviewed | Rights confirmed for exact scope |
| G3 — Brand | Clearance work and counsel decision where needed | Approved mark use only for defined scope |
| G4 — Regulatory | Current jurisdiction/activity review and required permissions | Lawful scope established |
| G5 — Counterparty | Qualification evidence and authorized signatories | Counterparty qualified for defined scope |
| G6 — Contract | Final agreement, approvals, signatures, effective dates | Contract active |
| G7 — Commercial controls | Quality, claims, reporting, accounting, and audit controls | Limited launch only if separately authorized |

If a required gate fails, is disputed, or expires, stop progression and record the reason. No gate in this draft is marked passed.

## 14. Access, privacy, and records retention

- Public repository files contain templates, non-sensitive status summaries, and non-confidential evidence references only.
- Confidential agreements, personal information, identity documents, signatures, laboratory reports under confidentiality, and trade secrets belong in access-controlled storage.
- Apply least-privilege access and maintain an access/change log.
- Do not place passwords, API keys, bank details, government ID numbers, private addresses, or unredacted signatures in Git.
- Retain superseded records and their history unless a lawful retention/deletion rule requires otherwise.
- Record deletion or correction with a reason, authority, date, and preservation of the audit trail where legally appropriate.
- Set a retention schedule with counsel; no retention period is invented here.

## 15. Initial work queue

| ID | Task | Priority | Completion evidence |
|---|---|---|---|
| SG2-01 | Confirm the origin and intended meaning of each working concept | High | Founder-confirmed concept notes; no identity claim |
| SG2-02 | Create one IP record per original SETA asset | High | Asset IDs and dated source evidence |
| SG2-03 | Identify any third-party assets or breeder claims | High | Source and rights evidence or explicit unknown |
| SG2-04 | Build secure breeder/contributor contact and authority records | High | Controlled records; private data not committed |
| SG2-05 | Conduct preliminary trademark search work | Medium | Dated search logs, not a legal clearance |
| SG2-06 | Prepare rights-instrument review checklist for counsel | High | Counsel-ready checklist |
| SG2-07 | Define controlled evidence storage and access | High | Approved storage/access plan |
| SG2-08 | Identify qualified independent legal and tax reviewers | High | Reviewer candidates and engagement status |
| SG2-09 | Define laboratory qualification criteria | Medium | Scope/accreditation review checklist |
| SG2-10 | Define producer qualification evidence requirements | Medium | Counterparty checklist |
| SG2-11 | Establish accounting linkage requirements | Medium | CPA-reviewed ledger design |
| SG2-12 | Review registry records for contradictions and missing evidence | High | Signed review log and unresolved-issues list |

No task is complete merely because it appears in this table.

## 16. Open founder decisions

The following inputs remain deliberately blank and must not be guessed:

- Who originated each working name and when?
- Are the names intended as original SETA brands, references to third-party cultivars, or placeholders?
- Is there any written breeder communication or rights document for any concept?
- Which original SETA-created assets already exist, and who created each?
- Who will be authorized to approve registry changes?
- Which secure repository will hold confidential evidence?
- Who will provide legal, tax, trademark, and regulatory review?
- What business activities, if any, will be considered after the research-only phase?

## 17. Completion criteria

SG-002 is complete as a documentation deliverable when:

- The registry model and controlled status vocabulary are versioned.
- Four initial concept records exist with unknowns clearly identified.
- IP, provenance, rights, trademark, laboratory, producer, and royalty templates are defined.
- Release gates and privacy controls are documented.
- The index links to this package.
- No unsupported claim is upgraded to verified or authorized.

This completion standard does not mean that any cultivar is identified, any right is owned or licensed, any mark is cleared, any producer is approved, any contract is executed, or any regulated activity is permitted.

## 18. Next milestone

**SG-003 — Founding Operating Agreement Draft & Governance Decisions**

SG-003 should translate the SG-001 governance outline into a counsel-ready operating agreement questionnaire and decision schedule. It must leave member identities, ownership percentages, contributions, tax elections, management structure, and voting thresholds blank until the founder supplies and approves them. It must not represent a draft as executed or filed.

**End of SG-002.**
