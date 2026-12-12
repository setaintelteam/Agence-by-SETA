# SETA Compository Arithmetic Books

This directory contains human-readable book editions and their supporting learning materials.

## Publishing rule

A directory or draft file is not proof of publication. Every volume carries a version and status. Translations remain drafts until reviewed by qualified native-language mathematics editors. Numeric examples are shared through language-neutral test vectors so translations cannot silently change their mathematical meaning.

## Current arithmetic series

| ID | Volume | Status | Path |
|---|---|---|---|
| A01 | Counting, Place Value and Zero | Four language drafts; editorial review open | [A01](arithmetic/A01-counting-place-value-zero/) |
| A02 | The Four Operations | Four language drafts; editorial review open | [A02](arithmetic/A02-four-operations/) |
| A03 | Fractions, Decimals and Ratios | English draft authored; tests added; review and retrieval open | [A03](arithmetic/A03-fractions-decimals-ratios/en.md) |
| A04 | Measurement and Unit Conversion | English draft authored; exact vectors and tests added; metrology review pending | [A04](arithmetic/A04-measurement-unit-conversion/en.md) |
| A05 | Time, Calendars and Rates | Planned | — |
| A06 | Geometry for Everyday Use | Planned | — |
| A07 | Probability, Statistics and Uncertainty | Planned | — |
| A08 | Mechanical Calculators and Paper Instruments | Specification exists; book planned | — |
| A09 | Balanced Ternary and Alternative Number Systems | Specification foundation exists; book planned | — |
| A10 | Prediction Arithmetic and Forecast Evaluation | Specification exists; book planned | — |

## Book component structure

Each volume should include:
- `en.md`, `zh-Hans.md`, `ja.md`, `ko.md` where translated editions are available;
- canonical examples and language-neutral test vectors;
- exercises and answer keys;
- paper/mechanical practice sheet where relevant;
- source and editorial record.

## Broader SETA collections

The universal library architecture is defined in [SETA Universal Arithmetic Library 001](../docs/architecture/SETA-UNIVERSAL-ARITHMETIC-LIBRARY-001.md). Domain books and practical skill manuals are indexed in the documentation catalogue as they are authored and reviewed.

## Missing volumes and practical-skills programme

The actionable gaps, acceptance gates and execution order are tracked in [SETA Universal Library Missing Work Register 001](../docs/architecture/SETA-UNIVERSAL-LIBRARY-MISSING-WORK-REGISTER-001.md).

### Arithmetic volumes still to author
A05 Time, Calendars and Rates; A06 Geometry for Everyday Use; A07 Probability, Statistics and Uncertainty; A08 Mechanical Calculators and Paper Instruments; A09 Balanced Ternary and Alternative Number Systems; A10 Prediction Arithmetic and Forecast Evaluation.

A03 and A04 now have English drafts and language-neutral test assets. Both remain drafts pending clean-checkout and hosted CI evidence, independent mathematical review, source/rights review, translations and ARK catalogue registration.

### Practical-skills collections
Reading and communication; mathematics and reasoning; computing/AI/cybersecurity; scientific method and laboratory safety; engineering and trades; agriculture and food preservation; cooking and household skills; first aid and emergency preparedness; finance and business; arts and design; history/geography/civics; animal welfare and care; environmental science and conservation.

A skills volume must teach safe procedures and include assessment criteria. Reading a manual alone does not establish practical competence.


### A03 — Fractions, Decimals and Ratios
- [English draft](arithmetic/A03-fractions-decimals-ratios/en.md)
- [Canonical test vectors](../tests/arithmetic/vectors/fractions-decimals-ratios-001.json)
- [Executable tests](../tests/arithmetic/fractions-decimals-ratios.test.mjs)

### A04 — Measurement and Unit Conversion
- [English draft](arithmetic/A04-measurement-unit-conversion/en.md)
- [Exact conversion vectors](../tests/arithmetic/vectors/measurement-conversion-001.json)
- [Executable conversion tests](../tests/arithmetic/measurement-conversion.test.mjs)

### Practical skills pilot
- [Reusable volume template](skills/templates/practical-skills-volume-template.md)
- [Digital file organization pilot](skills/digital-file-organization/en.md)

These practical-skills artifacts are drafts. The pilot is not a cybersecurity or records-management certification.


### ARK registration status
A03 and A04 now have draft ARK book records and catalogue entries. Their canonical English Markdown paths and vector references are connected by integration tests. The records remain draft; review, clean-checkout/hosted CI and publication approval are still open.


### Provenance and publication templates
- [Source and rights register template](templates/source-and-rights-register-template.md)
- [Book edition review and publication governance](../docs/governance/BOOK-EDITION-REVIEW-AND-PUBLICATION-001.md)
