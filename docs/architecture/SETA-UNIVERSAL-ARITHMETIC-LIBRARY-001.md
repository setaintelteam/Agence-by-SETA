# SETA Universal Arithmetic Library 001

**Document ID:** SETA-UAL-001  
**Version:** 1.0.0  
**Status:** Architecture baseline; implementation and editorial review remain open  
**Repository:** Agence-by-SETA

## 1. Mission

Create a durable, expandable library in which knowledge and practical skills can be represented as linked, versioned, evidence-bearing records and published as readable books. Arithmetic is the common formal layer for quantities, relationships, procedures, constraints, calculations and testable models. It does not imply that every statement can be reduced to a number.

The library preserves human-readable explanations alongside machine-readable structures. A structured record supplements its source text; it does not replace context, meaning, evidence or judgment.

## 2. Compository model

A compository book is a collection of independently addressable knowledge components assembled into a coherent publication.

`Library → Collection → Book → Edition → Chapter → Concept → Record → Operation`

Each component has a stable identifier, version, status, provenance and relationship list. A book can be read as a whole or queried by chapter, concept or record. Reuse is by reference to a canonical record, not by silently copying and diverging content.

## 3. Core record model

A knowledge record should contain, where applicable:

- `record_id`, `record_type`, `schema_version`, `version`, `status`
- `title`, `domain`, `concept`, `plain_language_explanation`
- `formal_representation`: equations, symbolic expressions, logic, units or structured procedure
- `inputs`, `preconditions`, `steps`, `outputs`, `failure_states`
- `evidence`: source identifiers, method, date, evidence grade and limitations
- `uncertainty`: unknowns, missingness, confidence basis and unresolved conflicts
- `relationships`: prerequisite, supports, contradicts, example_of, derived_from and related_to
- `localizations`: language edition, translator, reviewer and review status
- `access_classification`, `owner_scope`, `retention` and audit references where needed

Not every record has numeric values. Unknown is not zero; missing is not false; an estimate is not an observation; a hypothesis is not a verified fact.

## 4. Arithmetic representation

The canonical arithmetic layer separates value and symbolic expression; operator identity and semantics; units and dimensions; preconditions and domain assumptions; result and precision policy; and provenance/reproducibility metadata.

Use exact integers, rational values or decimal strings where appropriate. Do not use binary floating-point as an unexamined representation for money, exact fractions or canonical test values. Reject incompatible units rather than silently coercing them.

TRINE and TRIKA may provide experimental number-system and logic representations. Their conformance, conversion rules and executable implementations must be independently tested before being treated as normative interchange standards.

## 5. Knowledge collections

Initial top-level collections:
- Mathematics and arithmetic
- Life sciences and Vitalistics
- Physical sciences and engineering
- Humanity, history and civilization
- Practical skills and trades
- Computing, AI and digital systems
- Arts, language and creative practice
- Earth, environment and space

These are navigation categories, not a claim that the library already contains all human knowledge. New disciplines can be added without changing existing record identities.

## 6. Book publication standard

Every book edition includes stable book and edition IDs; title, scope, intended reader and prerequisites; learning outcomes and chapter map; explanations, definitions, worked examples and exercises; answer key or evaluation rubric; applicable mechanical, paper and digital methods; sources, authorship, review history and known limitations; accessibility and print guidance; and machine-readable companion records and test vectors when applicable.

Publication status must be one of: `outline`, `draft`, `technical_review`, `translation_review`, `approved`, `superseded`. Do not call a draft "published" because a file exists.

## 7. Evidence and epistemic status

Use explicit labels: `OBSERVED`, `MEASURED`, `REPORTED`, `DERIVED`, `WELL_SUPPORTED`, `PRELIMINARY`, `HYPOTHESIS`, `CONFLICT`, `UNKNOWN`. A status must identify its basis and source. Mathematical correctness does not establish the truth of an empirical premise.

Preserve contrary findings, failed predictions and corrections. Never rewrite historical records to make a past forecast appear correct.

## 8. Pull, push and compository operations

Initial command vocabulary:
- `FIND(query)`: search an authorized catalogue.
- `PULL(record_id, version?)`: retrieve an authorized record.
- `OPEN(book_id, edition?)`: open a book edition.
- `LINK(source_id, relation, target_id)`: propose a relationship.
- `CALCULATE(operation_id, inputs)`: run an allow-listed deterministic operation.
- `PUSH(draft_record)`: submit a draft, never directly publish.
- `VERIFY(record_id, test_suite)`: run declared checks.
- `EXPORT(book_id, format)`: produce an authorized export.

A command parser is not an authorization system. A local in-memory prototype is not a persistent online service. Every future persistent implementation must authenticate the principal, authorize the exact action and scope, validate schemas, append an audit event and support recovery.

## 9. Privacy, security and rights

- Public knowledge and private reader records are separate data classes.
- Personal records are default-deny and reader-scoped.
- Enforce authorization on search, retrieval, derived results, export and synchronization.
- Do not use private reader data for training or cross-reader inference without separate informed opt-in.
- Minimize collection, define retention and deletion, and redact secrets from logs and examples.
- Record source, license, attribution and reuse restrictions for third-party material.
- Store only material the project has rights to reproduce; otherwise store bibliographic metadata, permitted excerpts and original summaries.

## 10. Quality gates

Before a book or record is approved: validate its schema; recompute deterministic examples independently; check unit consistency and edge cases; verify citations and rights; review uncertainty and conflicting evidence; review translations with qualified native-language editors; run accessibility and print checks; and record reviewer, commit and acceptance evidence.

## 11. Current implementation boundary

The repository contains draft book specifications, schemas, fixtures, a local command parser, a local arithmetic engine and a read-only in-memory catalogue index. These are development artifacts. They do not constitute a deployed multi-user repository, durable database, identity provider, live data feed or production authorization boundary.

## 12. Roadmap

- UAL-01: stable book/record catalogue and compository identifiers.
- UAL-02: file-backed Markdown and structured-record index.
- UAL-03: deterministic operation registry with unit-aware arithmetic.
- UAL-04: draft submission, review, approval and immutable version history.
- UAL-05: export, import, synchronization, conflict and recovery tests.
- UAL-06: multilingual publishing and review workflow.
- UAL-07: domain-specific collections and skill assessment.
- UAL-08: persistent service only after security, privacy and operational gates.

## 13. Acceptance

The library is accepted as a working repository only when a clean checkout can validate the catalogue and schemas, retrieve a versioned record, reproduce a calculation, reject unauthorized or invalid changes, preserve a draft/review history and export a book with provenance intact. Until those tests exist and pass, mark the relevant capabilities as planned or prototype.
