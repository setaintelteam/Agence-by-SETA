# Sprint 003 Addendum — A01 Multilingual Arithmetic Book
Date: 2026-12-12
Status: arithmetic workstream pre-sprint preparation

## Delivered
- [x] English draft: `books/arithmetic/A01-counting-place-value-zero/en.md`
- [x] Simplified Chinese draft: `books/arithmetic/A01-counting-place-value-zero/zh-Hans.md`
- [x] Japanese draft: `books/arithmetic/A01-counting-place-value-zero/ja.md`
- [x] Korean draft: `books/arithmetic/A01-counting-place-value-zero/ko.md`
- [x] Shared vectors: `tests/arithmetic/vectors/basic-place-value-001.json`

## Scope and status
A01 covers counting, digits, decimal place value, zero as quantity and placeholder, comparison, rounding, worked examples, common errors, exercises, answers, and paper/abacus methods. All editions use the same canonical examples and answer values.

The four language files are draft translations, not native-reviewed publications. The shared JSON vector file is data only; an executable test runner has not yet been added or run. No paper instrument has been fabricated, and no online service has been deployed.

## Next acceptance gates
1. Add executable tests that load the JSON vectors and verify operations.
2. Add a printable place-value board/worksheet.
3. Obtain independent native-language mathematics educator review.
4. Check the ARK book-record schema and index before registering the volume.
5. Begin A02 after A01 tests are executable.
