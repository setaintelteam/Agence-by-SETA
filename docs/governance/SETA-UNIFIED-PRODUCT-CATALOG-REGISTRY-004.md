# SETA Unified Product Catalog and Registry Standard 004

- **Document ID:** SETA-UNIFIED-PRODUCT-CATALOG-REGISTRY-004
- **Version:** 1.0.0
- **Status:** Proposed registry standard; catalog entries require evidence
- **Applies to:** iZeta, iDeta, iDelta, iDev and other SETA product families
- **Related:** SETA Product Brand and Intellectual Property Continuity Framework 002; SETA Hardware Manufacturing and Software Distribution Blueprint 003

## 1. Purpose

Establish one consistent catalog and identity system for SETA products, components and releases. The registry is intended to support Agence by SETA, ATLAS and future distribution channels without confusing concepts, prototypes, tested builds and commercial products.

This standard does not establish ownership, trademark clearance, certification, product availability or deployment. Each record must reflect evidence actually held.

## 2. Registry principles

1. One stable Product ID per distinct product.
2. Product IDs never change when a product is renamed or its version advances.
3. Hardware model, hardware revision, firmware release, software package and software release are separate identifiers.
4. Reuse the same product record across catalog views; do not create duplicate products for each platform or sales channel.
5. Record relationships between products, components and compatible releases.
6. Keep public catalog information separate from confidential ownership, supplier, security and customer records.
7. Use explicit lifecycle states and evidence references.
8. A catalog entry is not a claim that a product is ready, safe, certified or commercially available.

## 3. Product family catalog

The following family roles are proposed planning classifications:

| Family | Proposed scope | Typical catalog types |
|---|---|---|
| iZeta | Intelligence and connected experiences | Applications, AI interfaces, connected devices |
| iDeta | Design and data experiences | Design tools, data software, visualization |
| iDelta | Platforms and continuity | Platform services, storage, integration, continuity |
| iDev | Development and creator tools | IDEs, SDKs, APIs, build and test tools |

Family names and logos remain subject to clearance and ownership verification under the SETA trademark policy. A family assignment is a catalog classification, not a trademark license.

## 4. Identifier format

Use uppercase ASCII identifiers with hyphens. Avoid embedding mutable details such as a person's name, supplier, price, location or lifecycle status.

### 4.1 Product ID

Format: `SETA-[FAMILY]-[CLASS]-[SEQUENCE]`

Examples (illustrative only):
- `SETA-IZETA-SW-0001`
- `SETA-IDETA-SW-0001`
- `SETA-IDELTA-SVC-0001`
- `SETA-IDEV-DEV-0001`

Family codes: `IZETA`, `IDETA`, `IDELTA`, `IDEV`; use `CORE` for shared SETA infrastructure and `OTHER` for approved additional families.

Class codes:
- `HW` — physical hardware
- `FW` — independently catalogued firmware product
- `SW` — downloadable or installable software
- `SVC` — hosted or managed service
- `DEV` — developer tool or SDK
- `ACC` — accessory or peripheral
- `DOC` — separately distributed documentation product

The product sequence is a zero-padded integer allocated once by the registry steward. Never recycle retired IDs.

### 4.2 Hardware model and revision

- Model: `[FAMILY]-[MODEL]`, e.g. `IZETA-EDGE-01` (illustrative).
- Revision: `R[major].[minor]`, e.g. `R1.0`.
- Serial/batch identifiers are generated and managed separately; do not expose private manufacturing traceability data in public records.

A hardware revision changes when a physical or electrical design change affects form, fit, function, compatibility, safety, servicing or manufacturing. Record engineering change approval.

### 4.3 Software package and release

- Package identifier: stable reverse-domain or platform-specific namespace, controlled by SETA and checked for availability before use.
- Release version: Semantic Versioning where appropriate: `MAJOR.MINOR.PATCH`.
- Pre-release labels: `-alpha.N`, `-beta.N`, `-rc.N`.
- Build metadata may be appended for internal traceability but must not be used to imply a newer semantic release.

Use major version changes for incompatible public interfaces, minor for backward-compatible features and patch for backward-compatible fixes. If a platform requires another version scheme, record the mapping.

### 4.4 Firmware

Firmware release IDs must link to:
- supported Product IDs and hardware revisions;
- source revision and build provenance;
- signed artifact hash where available;
- release notes, test evidence and rollback procedure.

Do not treat firmware as universally compatible across visually similar hardware models.

### 4.5 Registry record ID

Format: `REG-[YYYY]-[SEQUENCE]`. This identifies a registry entry or change record, not the product itself.

## 5. Required product record fields

Every active catalog entry must include:

| Field | Requirement |
|---|---|
| Product ID | Unique, immutable |
| Product name | Approved display name |
| Family | One primary family |
| Product class | HW/FW/SW/SVC/DEV/ACC/DOC |
| Description | Factual, non-misleading |
| Lifecycle state | Controlled value from Section 6 |
| Current version/model | Applicable version and revision |
| Owner of record | Verified legal person/entity or “unconfirmed” |
| Product steward | Responsible operational contact/role |
| Repository/source | Controlled reference, if applicable |
| License | Actual license or “not yet assigned” |
| Dependencies | Product IDs and external components |
| Compatibility | Explicit tested/claimed matrix |
| Security/support | Status and support window |
| Evidence | Test, approval, clearance and release references |
| Last reviewed | Date and reviewer |

Do not place passwords, signing keys, personal identity documents, private addresses, customer data or confidential supplier quotes in the catalog.

## 6. Lifecycle states

Use exactly one primary state:

- **IDEA** — concept only; no approved requirements.
- **SPECIFIED** — requirements and acceptance criteria documented.
- **DESIGNED** — design/architecture record exists.
- **PROTOTYPE** — experimental hardware or software exists.
- **TESTING** — planned tests are actively being executed.
- **VERIFIED** — defined tests passed within documented scope; not a general certification.
- **PILOT** — limited and explicitly authorized evaluation.
- **RELEASED** — approved and actually distributed or offered.
- **SUPPORTED** — active maintenance/support obligations exist.
- **PAUSED** — work or distribution suspended.
- **RETIRED** — withdrawn with closure and continuity records.

State changes require a dated change record and evidence. Do not infer RELEASED or SUPPORTED from a public webpage, repository, mockup or announcement alone.

## 7. Compatibility registry

Compatibility is directional and version-specific. Each relationship must state:
- source Product ID and exact version/model/revision;
- target Product ID and exact version/model/revision;
- relationship type (requires, supports, integrates-with, replaces, conflicts-with);
- operating system/platform and environment;
- verification state (planned, claimed, tested, verified, unsupported);
- test evidence, known limitations and date.

Never use “compatible with all” without defined scope and evidence. A successful test on one device or version does not establish universal compatibility.

## 8. Ownership, marks and licenses

The registry should link to controlled records for:
- legal owner and chain-of-title evidence;
- brand clearance and permitted mark use;
- contributor agreements and assignments;
- third-party/open-source notices;
- customer license and warranty terms;
- patents, design rights or trade-secret records where applicable.

If ownership or licensing is unresolved, state **UNCONFIRMED** or **PENDING REVIEW**. Do not infer ownership from the brand family, repository location, authorship, payment or possession.

## 9. Registry governance

- Registry steward allocates IDs and validates required fields.
- Product steward maintains technical and lifecycle records.
- Legal/IP reviewer validates ownership, licenses and brand permissions.
- Release approver authorizes lifecycle changes that permit external distribution.
- Security/privacy reviewers approve relevant data and operational claims.

One person may hold more than one role only when authorized and recorded. High-impact changes should receive independent review where practical.

All changes must record registry ID, changed fields, previous value, new value, reason, author, approver and timestamp. Preserve history; do not silently rewrite prior release records.

## 10. Agence and ATLAS integration

Agence and ATLAS may consume the catalog through a versioned registry interface. Suggested read-only fields include Product ID, display name, family, class, lifecycle state, current release, compatibility references and public documentation URL.

Do not expose private owner records, supplier details, vulnerability information, customer data or signing metadata through public catalog endpoints.

Registry API design should support:
- stable identifiers;
- schema versioning;
- pagination and filtering;
- signed or otherwise authenticated administrative updates;
- audit history;
- export and offline snapshot;
- conflict detection and reconciliation.

Offline copies must display snapshot time and freshness status. A stale snapshot must not be presented as live product availability.

## 11. Initial implementation

1. Create a version-controlled catalog data file using the companion schema.
2. Assign IDs only to products with a sufficiently defined concept and steward.
3. Mark early-stage concepts IDEA or SPECIFIED.
4. Add evidence links and ownership status.
5. Review duplicate names and identifier collisions.
6. Define a validation script and tests before automating writes.
7. Add read-only catalog views to Agence/ATLAS only after schema and access controls are reviewed.
8. Keep public and confidential fields separated.

## 12. Status of this milestone

This standard and its schema are planning artifacts. No product IDs are asserted as already allocated unless a registry entry is explicitly created and reviewed. Example identifiers in this document are illustrative and must not be treated as assigned products.

No commercial release, certification, trademark clearance, manufacturing order or production deployment is authorized by this standard.
