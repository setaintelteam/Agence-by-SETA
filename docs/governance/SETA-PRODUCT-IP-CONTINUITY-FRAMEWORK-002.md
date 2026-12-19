# SETA Product Brand and Intellectual Property Continuity Framework 002

- **Document ID:** SETA-PRODUCT-IP-CONTINUITY-FRAMEWORK-002
- **Version:** 1.0.0
- **Status:** Proposed internal governance framework; legal review required
- **Owner:** To be designated by the eventual legal owner of SETA intellectual property
- **Related policy:** [SETA Brand, Trademark and Common-Law Use Policy 001](SETA-BRAND-TRADEMARK-POLICY-001.md)
- **Related register:** [SETA Product IP Register Template 002](../operations/SETA-PRODUCT-IP-REGISTER-TEMPLATE-002.md)

## 1. Purpose

SETA intends to design, develop, manufacture, distribute, license and support physical hardware and multiple software products. This framework defines how product identity, intellectual property, third-party rights, contracts, customer obligations and continuity records should be managed across that lifecycle.

It is designed to protect lawful continuity of the business and its products. It does not itself create a legal entity, transfer ownership, grant a patent, copyright or trademark, establish a trade secret, or replace a signed agreement.

## 2. Core rules

1. Identify the actual legal owner before signing contracts or making ownership claims.
2. Record who created each asset, under what agreement, and which third-party rights apply.
3. Separate SETA-created material from licensed, open-source, public-domain and customer-supplied material.
4. Do not assume repository possession, payment, employment, commissioning or contribution automatically transfers all intellectual property rights.
5. Preserve evidence of creation, approvals, releases, licenses, manufacturing and sales.
6. Give every product a stable identifier and version history.
7. Make customer-facing promises consistent with actual product capabilities, testing and support.
8. Maintain an exit, transfer, succession and recovery plan for every critical product.
9. Do not disclose trade secrets in public repositories, marketing materials or unsecured issue trackers.
10. Obtain qualified legal review for ownership, contracts, licensing, regulated products and cross-border sales.

## 3. Brand and product hierarchy

The four proposed brand families are planning identifiers, not verified clearances or registrations:

| Brand family | Intended focus | Illustrative product classes |
|---|---|---|
| iZeta | Intelligence and connected experiences | AI applications, communication interfaces, connected user experiences |
| iDeta | Design and data experiences | Design software, data tools, digital workflows |
| iDelta | Platforms and continuity | Platform software, integration, storage, networking and continuity tools |
| iDev | Development and creator tools | IDEs, SDKs, APIs, build tools, developer services |

A product may use:
- a SETA source identifier;
- one primary family mark;
- a distinct product name and model/version;
- a logo or icon;
- a software package identifier or hardware model number.

Keep these concepts separate in the product register. A product name, logo, app icon, domain, package identifier and hardware model number may each require separate availability, ownership or legal review.

## 4. Product classes and lifecycle controls

### 4.1 Physical hardware

Examples may include computing devices, edge units, network equipment, storage appliances, sensors, controllers, interfaces and accessories.

For each hardware product, record:
- design owner and engineering contributors;
- industrial design, schematics, PCB, firmware and mechanical files;
- bills of materials and component suppliers;
- manufacturer and contract-manufacturer identity;
- tooling, molds, fixtures and test equipment ownership;
- component datasheets and license restrictions;
- safety, radio, electrical, environmental and other applicable compliance review;
- serial/batch identifiers, revisions and change history;
- quality-control acceptance, warranty and repair process;
- product labeling, packaging and mark placement approvals.

Do not imply a product is certified, compliant, production-ready or safe for a use unless the relevant evidence supports that exact claim. Requirements depend on product design, radio features, electrical characteristics, intended use and sales jurisdiction. Have qualified specialists determine applicable obligations before sale.

### 4.2 Firmware and embedded software

Record source code, build scripts, toolchains, firmware signing process, update mechanism, rollback behavior, security advisories, third-party libraries and the hardware revisions supported.

Keep signing keys and credentials in controlled secret-management systems. Never put private signing keys, passwords or customer secrets in this public repository.

### 4.3 Downloadable software

Record source code, compiled releases, dependencies, package names, application-store listings, license notices, release signatures, update policy, supported platforms and end-of-support dates.

A repository commit or internal build is not the same as a commercial release. Mark prototype, test, pilot and released states accurately.

### 4.4 Hosted software and services

Record the service operator, hosting providers, data flows, service terms, privacy notices, subprocessors, backup design, uptime statements, security controls, incident communications and service-retirement plan.

Customer data is not SETA-owned merely because it is stored or processed by a SETA service. Define customer ownership, permitted processing, export, deletion and retention in the applicable agreement and privacy documentation.

## 5. Intellectual property categories

### 5.1 Trademarks and service marks

Use the companion trademark policy and evidence register. Maintain separate records for each mark and goods/service scope. Clearance, adoption, actual use and registration are distinct statuses.

### 5.2 Copyright

Copyright may apply to original software code, documentation, graphics, artwork, product manuals, audiovisual material and other original expression. Maintain creation provenance and signed agreements.

Copyright generally protects expression, not an abstract idea, function, system or method. Patent, trade-secret, contract or other analysis may be relevant to different subject matter. Do not assume that publishing code or a document gives SETA exclusive rights to the underlying concept.

### 5.3 Patents and inventions

Potentially patentable inventions require prompt confidential review before public disclosure. Record inventors accurately and preserve dated invention disclosures. Do not promise that an idea is patentable or that SETA owns an invention without reviewing inventorship, assignments, prior art and applicable law.

### 5.4 Trade secrets and confidential know-how

A trade secret requires information to qualify under applicable law and reasonable measures to preserve secrecy. Use:
- need-to-know access;
- confidentiality agreements where appropriate;
- classification labels;
- access logs and secure storage;
- controlled sharing and return/deletion procedures.

A label alone does not make information a trade secret. Publicly disclose only information approved for release.

### 5.5 Designs, domains and identifiers

Maintain records for product appearance, drawings, logos, domains, app-store accounts, package namespaces, social handles and other identifiers. Different rights and renewal rules may apply. Domain registration does not establish trademark rights.

## 6. Contributor and employee-created work

Before work begins, use written agreements appropriate to the relationship and jurisdiction. Agreements should identify:
- parties and legal names;
- project and scope;
- pre-existing/background intellectual property each party retains;
- deliverables and acceptance;
- ownership or license of new work;
- assignment language where legally appropriate;
- moral rights treatment where applicable and legally permissible;
- confidentiality and permitted disclosures;
- open-source and third-party component obligations;
- payment, expenses and termination;
- return of equipment, credentials and confidential materials;
- assistance with registrations or enforcement where appropriate.

Do not use a blanket statement that “all contributions belong to SETA” without a valid legal basis and signed instrument. Employment, contractor and volunteer relationships can have different rules. Obtain legal review before relying on work-made-for-hire language or assignments.

## 7. Third-party, open-source and supplier IP

Maintain a software bill of materials (SBOM) for each releasable software product where feasible and appropriate. Track:
- component name, version and source;
- copyright and license identifier;
- notices and source-offer obligations;
- modifications and patches;
- security vulnerabilities and support status;
- redistribution and attribution requirements;
- patent or trademark terms where relevant;
- approval for inclusion and release.

For hardware, maintain a component and supplier rights register, including firmware, reference designs, CAD files, datasheets, tooling and manufacturing documentation.

Do not copy third-party code, artwork, fonts, models, datasets, firmware or designs into SETA products until the license and permitted use have been reviewed. “Available online,” “open source,” “free,” and “public domain” are not interchangeable. Some licenses require source disclosure, notices, attribution, reciprocal licensing or other conditions.

Keep customer-provided code and data isolated from SETA-owned code and data. Define rights to modifications, feedback, integrations and deliverables contractually.

## 8. Manufacturer, supplier and distributor controls

Written agreements should address, as applicable:
- specifications, tolerances and approved revisions;
- ownership of designs, tooling, test fixtures and improvements;
- prohibition on unauthorized substitution or overproduction;
- component provenance and counterfeit prevention;
- confidentiality and access to technical files;
- quality inspections, traceability and corrective action;
- compliance evidence and test reports;
- packaging, labels and trademark quality controls;
- warranties, recalls, returns and repair obligations;
- cybersecurity and firmware update responsibilities;
- export/import, sanctions and jurisdiction-specific compliance;
- subcontracting and supplier flow-down obligations;
- termination, transition assistance and return of property;
- audit rights, insurance and liability allocation.

Do not send proprietary designs or tooling to a manufacturer until the contract and ownership position are reviewed and signed.

## 9. Customer licensing, sales and warranties

Every released product must have customer terms appropriate to its category.

### Hardware terms may address
- seller/manufacturer identity;
- model and included accessories;
- purchase, delivery and return conditions;
- express warranty and exclusions;
- repair/replacement process;
- safety instructions and intended use;
- software/firmware license included with the device;
- updates and end-of-support policy;
- limits and remedies, subject to applicable law.

### Software terms may address
- license grant and scope;
- permitted users, devices and environments;
- restrictions and acceptable use;
- subscription and renewal;
- third-party/open-source notices;
- updates, support and compatibility;
- customer data and privacy;
- suspension, termination and export;
- warranty disclaimers and liability terms, subject to applicable law.

Do not publish terms that conflict with mandatory consumer-protection, privacy, accessibility, product-safety or other applicable laws. Obtain legal review in each launch jurisdiction.

## 10. Security, privacy and technical continuity

Maintain:
- source-control history and protected release tags;
- multi-factor authentication and least-privilege access;
- secure backup of repositories, build artifacts and design files;
- encrypted storage for sensitive IP;
- software signing and release provenance;
- vulnerability reporting and patch process;
- reproducible build or build-provenance records where practical;
- documented recovery of critical accounts and services;
- customer-data export, retention and deletion procedures.

Do not store passwords, signing keys, private certificates, personal identity numbers, unredacted customer records or confidential supplier pricing in public repository documentation.

## 11. Product release gates

| Gate | Required evidence | Release decision |
|---|---|---|
| P0 — Concept | Product ID, intended use, owner candidate, risk notes | Concept only |
| P1 — Rights review | Contributor agreements, background IP, third-party license review | Development authorization |
| P2 — Design review | Specifications, design provenance, security/safety review plan | Prototype authorization |
| P3 — Verification | Test records, defects, compatibility, required compliance evidence | Pilot decision |
| P4 — Commercial readiness | Legal owner, cleared brand review, contracts, labels, support and warranty, supply chain | Authorized sale decision |
| P5 — Maintenance | Updates, vulnerability handling, support, quality and evidence retention | Continued support |
| P6 — Retirement/transfer | Customer notice, export/support transition, license and ownership review, archive | Closure or succession |

A completed document or prototype does not automatically pass a gate. Record evidence, reviewer, date, limitations and decision.

## 12. Product retirement, transfer and succession

For every product define:
- responsible owner and backup steward;
- repository and build-system access succession;
- supplier and manufacturing contact continuity;
- customer support and warranty obligations;
- security update commitments and end-of-life notice;
- data export and deletion;
- license transferability;
- domain, app-store and certificate ownership;
- escrow or source-access arrangements if contractually required;
- archive and recovery procedure.

A sale, assignment, merger or transfer of IP must be documented with proper authority and review of associated goodwill, licenses, customer commitments, liabilities and chain of title. Do not transfer customer data or credentials merely because a product or mark changes hands.

## 13. Public repository and disclosure rules

Public repository content should be limited to material approved for public release. Before publication, review for:
- credentials and secrets;
- private keys and certificates;
- personal or customer information;
- supplier-confidential information;
- unpublished inventions or trade secrets;
- third-party code and license obligations;
- unlicensed media, fonts, logos or datasets;
- inaccurate product, safety or compliance claims.

Use private systems for sensitive contracts, invention disclosures, customer records and detailed supplier pricing. Public documentation may describe the process and link to controlled internal record IDs, not expose the protected records.

## 14. Implementation sequence

1. Identify the legal owner or owner candidate and authority to sign.
2. Assign stable IDs to the four brand families and each planned product.
3. Complete mark clearance before public commercial commitments.
4. Adopt contributor and contractor IP agreement templates after legal review.
5. Establish third-party software and hardware component registers.
6. Create manufacturer/supplier agreement checklists.
7. Define product release, warranty, support and retirement policies.
8. Establish secure IP evidence storage and continuity backups.
9. Conduct a release-readiness review before any sale or public service launch.

## 15. Limitations and review

This is a general operational framework, not legal advice. Intellectual property ownership and product obligations vary by facts, contract, entity structure and jurisdiction. Obtain qualified legal advice before signing assignments, manufacturing agreements, distribution terms, customer licenses, warranties or enforcement demands.

Review annually and whenever SETA forms or changes its legal owner, launches a product category, enters a new country, accepts investment, hires contributors, engages a manufacturer or transfers a product.

**Current project status:** planning framework only. It does not verify that a legal entity exists, that any product is manufactured or commercially released, that a mark is cleared, or that SETA owns any unassigned contribution or third-party component.
