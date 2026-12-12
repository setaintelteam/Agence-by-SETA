# Sprint 004 — A01 ARK Integration and Printable Instrument
Date: 2026-12-12
Branch: `research/human-canine-vitalistics-ark-online-001`
Status: implementation package committed; hosted CI verification pending

## Goal
Make the first multilingual arithmetic volume discoverable in the ARK example catalogue, provide a print-first learning instrument, and add automated integration coverage.

## Delivered
- [x] Registered `SETA-ARITH-A01` in `examples/ark-online/book-catalogue-1.0.0.json`.
- [x] Added schema-shaped ARK book record fixture at `examples/ark-online/a01-book-record-1.0.0.json`.
- [x] Added printable four-place board and exercise sheet at `books/arithmetic/A01-counting-place-value-zero/printable-board.md`.
- [x] Added ARK integration tests for catalogue registration, locale file presence, record metadata and read-only FIND/PULL.
- [x] Added A01 record schema validation to the existing ARK schema test suite.

## Validation evidence
- The book-record and catalogue schemas were inspected before creating the fixtures.
- The catalogue and record JSON were serialized as valid JSON during authoring.
- The new test files are wired into the repository's existing `node --test` conventions.
- Hosted GitHub Actions result has not yet been observed; do not call the tests green until a completed run is inspected.
- Native-language review and classroom print testing remain pending.

## Boundaries
The ARK catalogue fixture is an example data file consumed by the existing read-only index; this does not create a hosted database or live publishing service. PUSH remains draft-only under the existing command-engine contract. The worksheet is a paper prototype, not a manufactured calculator.

## Next gates
1. Confirm the existing PR receives the ARK Online workflow run and inspect its conclusion.
2. If tests fail, fix only evidenced failures and rerun.
3. Obtain independent native-language review of the four A01 editions.
4. Test worksheet legibility at A4 and US Letter actual size.
5. Start A02 only after A01 catalogue and test acceptance.
