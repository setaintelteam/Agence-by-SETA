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
| A04 | Measurement and Unit Conversion | Planned | — |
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
A03 Fractions, Decimals and Ratios; A04 Measurement and Unit Conversion; A05 Time, Calendars and Rates; A06 Geometry for Everyday Use; A07 Probability, Statistics and Uncertainty; A08 Mechanical Calculators and Paper Instruments; A09 Balanced Ternary and Alternative Number Systems; A10 Prediction Arithmetic and Forecast Evaluation.

These are backlog entries, not completed books. Each needs authored chapters, exercises, answer keys, language-neutral test vectors, sources/rights metadata, review, and ARK catalogue registration.

### Practical-skills collections
Reading and communication; mathematics and reasoning; computing/AI/cybersecurity; scientific method and laboratory safety; engineering and trades; agriculture and food preservation; cooking and household skills; first aid and emergency preparedness; finance and business; arts and design; history/geography/civics; animal welfare and care; environmental science and conservation.

A skills volume must teach safe procedures and include assessment criteria. Reading a manual alone does not establish practical competence.
\n\n### A03 — Fractions, Decimals and Ratios\nThe English 1.0.0-draft is authored at `arithmetic/A03-fractions-decimals-ratios/en.md`. Canonical exact-arithmetic vectors and a Node test suite are in `../tests/arithmetic/vectors/fractions-decimals-ratios-001.json` and `../tests/arithmetic/fractions-decimals-ratios.test.mjs`. Mathematical review, translations, ARK registration and hosted CI remain open.\n