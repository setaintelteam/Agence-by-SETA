# SETA Universal Library — Missing Work and Acceptance Register

**ID:** SETA-UAL-GAP-001  
**Version:** 1.0.0  
**Status:** Active backlog; this document records work not yet complete  
**Updated:** 2026-12-12  
**Branch:** research/human-canine-vitalistics-ark-online-001

## Purpose

This register turns the known gaps in the SETA Universal Arithmetic Library, ARK Online and the wider Agence repository into traceable work. It is a backlog, not a claim that planned features are implemented. Close an item only with repository paths and reproducible test, review or deployment evidence.

## 1. Arithmetic book programme

### Current volumes
- A01 — Counting, Place Value and Zero: four language drafts; native-language review, full test coverage and publication approval remain open.
- A02 — The Four Operations: four language drafts; clean-checkout/hosted CI, native-language review, ARK registration and publication approval remain open.
- A03 — Fractions, Decimals and Ratios: English draft and exact vectors/tests authored; clean-checkout/hosted CI, independent mathematical review, translations, rights review and ARK registration remain open.
- A04 — Measurement and Unit Conversion: English draft and exact conversion vectors/tests authored; metrology review, clean-checkout/hosted CI, translations, rights review and ARK registration remain open.

### Missing volumes
- A05 — Time, Calendars and Rates: time intervals, time zones, calendars, rates, speed and compound rates; explicitly model calendar conventions and daylight-saving ambiguity.
- A06 — Geometry for Everyday Use: lengths, perimeter, area, volume, angles, scale drawings and geometric reasoning.
- A07 — Probability, Statistics and Uncertainty: distributions, sampling, descriptive statistics, inference limits, risk communication and calibration.
- A08 — Mechanical Calculators and Paper Instruments: design history, safe operating instructions, drawings, tolerances, materials, prototype test plan and manufacturing cost methodology.
- A09 — Balanced Ternary and Alternative Number Systems: formal definitions, conversion algorithms, arithmetic, examples, error analysis, TRINE/TAM relationship and executable conformance tests.
- A10 — Prediction Arithmetic and Forecast Evaluation: baselines, data leakage controls, calibration, uncertainty intervals, scoring rules, drift, backtesting, abstention and domain-specific limits.

Acceptance for every volume: complete authored chapters; worked examples; exercises and answer key; canonical test vectors; source and rights record; accessibility and print review; technical review; translation review where applicable; edition/version metadata; ARK catalogue entry; successful retrieval and export tests.

## 2. Universal practical-skills encyclopedias

Create a common skills-book template and domain volumes. Initial priority collections:
- Reading, writing, communication and languages.
- Mathematics, logic and critical thinking.
- Computing, software engineering, AI and cybersecurity.
- Scientific method, laboratory safety and research literacy.
- Engineering, electronics, mechanics and maintenance.
- Construction, carpentry, plumbing and electrical safety.
- Agriculture, horticulture, soil, forestry and food preservation.
- Cooking, nutrition literacy, food safety and household management.
- First aid and emergency preparedness, with qualified-source review and clear scope boundaries.
- Finance, accounting, economics and business operations.
- Arts, music, design and creative production.
- History, geography, civics and cultural literacy.
- Animal care, welfare, training and veterinary referral boundaries.
- Environmental science, climate, water and conservation.

Each skill must distinguish knowledge from demonstrated competence. Include prerequisites, tools/materials, safety hazards, stepwise procedures, quality criteria, common errors, assessment rubric, source dates and referral/escalation conditions. Do not claim a reader is competent solely because they completed a text lesson.

## 3. ARK Online retrieval and publishing workflow

- Extend read-only catalogue retrieval to resolve canonical Markdown paths and return bounded excerpts. A local bounded-excerpt prototype now exists at src/ark-online/markdown-retrieval.mjs with path, symlink, size and range checks; tests are authored but not yet executed or security-reviewed.
- Add search across title, subject, concept, language and tags with deterministic ranking and explainable results.
- Add language/edition selection and fallback behavior that never silently substitutes an unreviewed translation.
- Add draft-only PUSH intake with schema validation, author identity placeholder clearly marked non-production, review queue and immutable revision history.
- Add approval, supersession and withdrawal states; preserve prior editions.
- Add deterministic LINK relationship validation and cycle/duplicate policy.
- Add export/import for Markdown and structured records with checksums and provenance.
- Add sync design with idempotency keys, optimistic concurrency, conflict resolution, retry and recovery.
- Add backup/restore and catalogue rebuild tests.
- Add pagination, resource limits, query timeouts and malformed-input handling.
- Add end-to-end tests from clean checkout and hosted CI evidence.

Boundary: local parser/index and fixtures are not a deployed multi-user service, database, identity system or durable storage layer.

## 4. Arithmetic and formal-methods coverage

- Define a typed expression grammar and parser for supported arithmetic; reject malformed and unsupported expressions.
- Add signed integer, rational, decimal, percentage, ratio, exponent, modulo and comparison suites.
- Define overflow, precision, rounding, division, negative remainder and precedence conventions.
- Add unit/dimension types and dimensional-analysis checks.
- Add property-based tests, boundary tests, fuzzing and cross-implementation differential tests.
- Define operation registry metadata, stable IDs, versioning and deprecation.
- Specify TRINE balanced-ternary encoding/conversion and TRIKA logic semantics with test vectors.
- Establish conformance between prose definitions, schemas, code and examples.

## 5. Evidence, sourcing and intellectual property

- Add a source registry with title, creator, publisher, date, stable locator, retrieval date, license/rights, quotation limits and archived provenance where permitted.
- Define evidence-quality labels per domain; do not equate arithmetic consistency with empirical truth.
- Preserve disagreement, uncertainty, missing values and historical corrections.
- Add a citation checker and stale-source review policy.
- Require human review for high-impact health, safety, legal, financial and engineering content.
- Use original explanations and licensed/public-domain material; do not copy entire copyrighted books or proprietary training datasets.

## 6. Multilingual publishing and accessibility

- Establish translation memory/glossary, locale conventions, script/font coverage and mathematical typography rules.
- Require qualified native-language review for zh-Hans, ja and ko; add other languages only with a reviewer plan.
- Keep examples/test vectors language-neutral.
- Test right-to-left readiness, screen-reader structure, keyboard navigation, contrast, plain-language readability and print layout.
- Record translator, reviewer, date and review outcome for every edition.

## 7. Security, privacy and governance

- Complete threat model and data classification for public knowledge, private reader data, contributor data and secrets.
- Implement authentication, authorization, least privilege, reader-scoped private records and revocation before multi-user deployment.
- Enforce authorization on search, retrieval, derived results, export, sync and admin actions.
- Add rate limits, abuse controls, input validation, output encoding and dependency/secret scanning.
- Define audit event schema, integrity protection, retention, deletion and incident response.
- Separate public book knowledge from reader activity; no cross-reader personalization or model training on private records without explicit opt-in.
- Define copyright, attribution, contributor terms, takedown/correction and content moderation processes.

No claim of "unhackable" is acceptable. Security claims require a threat model, independent review, test evidence and ongoing operations.

## 8. Operations, release and sustainability

- Add local setup, contributor guide, configuration and secret-management guide.
- Add operator runbooks, troubleshooting, backup/restore, incident and recovery playbooks.
- Establish CI status and preserve successful run URLs tied to commits.
- Add release tags, changelog, compatibility policy, rollback and sign-off.
- Define service objectives, monitoring, alerting, ownership and support process before deployment.
- Separate simulated capabilities from verified hardware, provider, production and persistent-service capabilities.
- Document cost model, licensing, storage growth, compute assumptions and vendor exit strategy before incurring new spend.

## 9. Recommended execution order

1. Close A01/A02 mathematical and retrieval tests; record clean-checkout and CI evidence.
2. Complete ARK Markdown retrieval integration, path-security review and clean-checkout tests.
3. Complete A03/A04 mathematical and metrology review, source/rights metadata, translations and publication registration; then author A05/A06.
4. Expand the reusable skills-book template and review the first practical-skills collection.
5. Complete evidence/source registry, publication workflow and rights review.
6. Expand arithmetic coverage, TRINE/TRIKA conformance and calculator design/test artifacts.
7. Complete security/privacy/identity and persistence qualification before multi-user or production claims.
8. Add remaining A05–A10 books and domain encyclopedias in dependency order.

## 10. Completion reporting

For each item report one of: `NOT_STARTED`, `DRAFTED`, `IMPLEMENTED_UNVERIFIED`, `TESTED`, `REVIEWED`, `APPROVED`, `DEPLOYED_VERIFIED`. Include evidence and date. A drafted specification is not an implementation; a local test is not hosted CI; a passing schema is not a security assessment; a generated book is not a reviewed publication.


## 11. Sprint 004 update — 2026-12-12

### Authored or implemented as draft
- A03 English draft and exact rational test source are present; the committed test source formatting defect was corrected. A reconstructed focused harness passed all 12 A03 cases; clean-checkout execution and independent review remain open.
- A04 English measurement and unit-conversion draft, 12 exact conversion vectors and Node test source are present. A reconstructed focused harness passed all 12 A04 cases after correction of the mile-to-metre factor; clean-checkout/hosted CI and independent metrology review remain open.
- A local read-only Markdown excerpt prototype was added. It checks relative paths, resolved paths, symlink escapes, file type, byte limits and line limits. Ten reconstructed local tests passed; this is not a production sandbox or a fully race-resistant security boundary, and clean-checkout execution/security review remain open.
- A practical-skills volume template and a low-risk digital file-organization pilot were added. Both remain drafts.
- Sprint 004 plan and execution log were created as a 40-hour, five-block plan; no continuous background execution is implied.

### Remaining critical gaps
- Clean-checkout execution of all tests and successful hosted CI tied to a specific commit.
- ARK catalogue-to-Markdown record integration, edition selection, search, draft review/approval, export/import and persistence.
- Source/rights registry, native-language translation review and publication workflow.
- Independent mathematical, metrology, security and accessibility review.


### ARK catalogue integration progress — 2026-12-12
- A03 and A04 draft records now point to their canonical English Markdown editions and language-neutral vector suites.
- The catalogue has corresponding entries and a local integration test that pulls each record and requests a bounded Markdown excerpt.
- This is repository-local registration only. The tests have not yet been executed from a clean checkout or hosted CI; no deployed ARK service, authentication, durable storage or publication approval is implied.


The bounded Markdown reader was hardened to reject Windows drive-relative and dot-segment paths, use a bounded file-handle read and apply O_NOFOLLOW where supported. Ten focused retrieval tests passed in the reconstructed Node harness. This does not replace clean-checkout testing or independent security review; a complete race-resistant sandbox is not claimed.


The catalogue integration path was also exercised in a reconstructed Node.js v22.16.0 harness: 4/4 A03/A04 registration, vector-reference, PULL and bounded Markdown retrieval checks passed. Combined focused reconstructed harness result is 38/38. Clean-checkout and hosted CI execution remain open.


### Publication governance progress — 2026-12-12
- A book-edition review and publication governance proposal now defines lifecycle states, independent review roles, source/rights gates, translation review, accessibility checks, approval, correction, withdrawal and supersession.
- A reusable source-and-rights register template is available for book authors.
- These are governance documents only. Review identity, approval authority, immutable audit, rights adjudication and automated publication controls are not yet implemented.
