# SETA Multilingual Arithmetic Books 001
Version: 1.0.0
Status: proposed curriculum and content standard
Languages: English (en), Simplified Chinese (zh-Hans), Japanese (ja), Korean (ko)

## Mission
Create a durable collection of arithmetic books that can be read, printed, copied, taught and used without a network connection. Each book has one canonical mathematical meaning and four reviewed language editions. Translation must never change an operation, value, unit, condition or safety warning.

## Book families
1. Number foundations: counting, place value, zero, signed numbers, fractions, decimals and ratios.
2. Operations: addition, subtraction, multiplication, division, powers, roots and order of operations.
3. Measurement: length, mass, time, area, volume, temperature and unit conversion.
4. Practical arithmetic: money, budgeting, rates, proportions, calendars and schedules.
5. Geometry and spatial arithmetic: angles, scale, area, perimeter and volume.
6. Probability and statistics: distributions, averages, uncertainty, sampling and calibration.
7. Mechanical arithmetic: abacus, counting boards, place-value sliders, logarithmic scales and gear calculators.
8. Balanced ternary and SETA arithmetic: introduce only with explicit notation, conversion rules and independently checked examples.
9. Predictive arithmetic: forecasts, intervals, probabilities, baselines and validation; never present estimates as certainty.
10. Domain books: Earth systems, human research and animal observation, each with its own evidence and validation standards.

## Canonical chapter structure
Every chapter MUST include:
- Stable book_id, chapter_id, edition, version and publication status.
- Learning objective and prerequisite knowledge.
- Plain-language explanation.
- Formal definition and notation.
- Worked examples with intermediate steps.
- Mechanical method, where applicable.
- Calculator method and command syntax.
- Common errors and reasonableness checks.
- Practice problems and answer key.
- Accessibility notes and diagrams described in text.
- Source references, author/reviewer and revision history.

## Mathematical invariance
The canonical content model stores symbolic expressions, values, units, operator identifiers and semantic labels separately from translated prose. Localized editions render those records. Translators must not manually alter numeric values or operation identifiers. Every example is checked against a language-neutral test vector.

## Four-language editorial policy
- English: en
- Simplified Chinese: zh-Hans
- Japanese: ja
- Korean: ko

Use native mathematical terminology and natural instructional language. Preserve standard mathematical symbols where unambiguous. Provide a glossary for terms that do not map one-to-one. Record translator and independent reviewer for each edition. Mark machine-generated translation as draft until human review. Do not silently mix Simplified and Traditional Chinese.

## Accessibility and print
Books must work in monochrome print, large print, screen readers and low-bandwidth text. Avoid color-only distinctions. Use clear tables, high-contrast diagrams, descriptive captions and consistent symbols. Include printable worksheets and answer keys.

## Verification
- Recompute every worked example with an independent implementation.
- Verify all four translations against the same canonical test vectors.
- Check decimal separators, digit grouping, negative signs, units and date formats.
- Use native-language reviewers for terminology and readability.
- Keep historical editions immutable; issue corrected versions with a change log.

## Initial volume set
- A01: Counting, Place Value and Zero
- A02: The Four Operations
- A03: Fractions, Decimals and Ratios
- A04: Measurement and Unit Conversion
- A05: Time, Calendars and Rates
- A06: Geometry for Everyday Use
- A07: Probability, Statistics and Uncertainty
- A08: Mechanical Calculators and Paper Instruments
- A09: Balanced Ternary and Alternative Number Systems
- A10: Prediction Arithmetic and Forecast Evaluation

## Status boundary
This document defines a book programme. It does not claim that all volumes have been authored, translated, reviewed, printed or published.
