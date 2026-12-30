# VERA SETA 1 — Arithmetic Engine Acceptance Contract 001

- **Record:** VERA-SETA-1-AC-001
- **Version:** 1.0.0
- **Status:** Test contract; implementation not yet present
- **Package:** `vera-seta-1`
- **Product ID:** `SETA-IDEV-SW-0001`

## 1. Scope

Define deterministic, local arithmetic behavior for the VERA SETA 1 balanced-ternary puzzle core. This is a test contract and fixture specification, not runtime code. It does not authorize changes to the existing ISH runtime or application surface.

## 2. Canonical representation

Machine-readable fixtures use ASCII symbols:
- `-` = −1
- `0` = 0
- `+` = +1

Visual interfaces may display the negative symbol as Unicode minus `−`, but input normalization must be explicit and tested. Do not silently accept look-alike Unicode characters.

For a fixed-width three-trit puzzle, place weights are `[9, 3, 1]`. Decode a row by summing each digit value multiplied by its place weight.

## 3. Required operations

1. **Parse:** accept only declared symbols and the declared width.
2. **Decode:** calculate the exact integer represented by a trit string.
3. **Add:** add decoded row values using integer arithmetic.
4. **Encode:** convert an integer in the representable three-trit range (−13 through +13) into exactly three balanced-ternary symbols.
5. **Validate:** reject malformed symbols, invalid widths, out-of-range totals and malformed puzzle definitions.
6. **Explain:** return a deterministic breakdown of each row, total, and encoded answer.

No floating-point arithmetic, network access, arbitrary code evaluation, shell execution, or background process is required by this contract.

## 4. Golden vectors

The companion fixture `examples/ish/vera-seta-balanced-ternary-vectors-1.0.0.json` is normative for this checkpoint. It contains all 27 three-trit values from −13 through +13 and three puzzle examples.

The primary puzzle is:
- `+0+` = 9 + 0 + 1 = 10
- `0+-` = 0 + 3 − 1 = 2
- total = 12
- 12 encodes as `++0`

## 5. Negative tests

The implementation must reject:
- symbols outside the exact alphabet;
- wrong-width rows when fixed width is required;
- overlong input;
- missing rows or place weights;
- unequal row widths;
- unsafe or excessive dimensions;
- totals outside the selected output width;
- malformed JSON or unknown manifest properties.

Failure must be deterministic and must not write a completion record.

## 6. Progress ledger contract

A local progress record may contain only:
- puzzle ID and package version;
- attempt count;
- completion state;
- optional user-authored note;
- timestamp.

No biometric, health, location, contact, or account data is needed. No network sync is enabled by default. Progress is written only to an explicitly selected local workspace. A missing or unwritable workspace must produce a clear error rather than silently choosing another location.

## 7. Acceptance matrix

| ID | Requirement | Evidence required |
|---|---|---|
| VSL-T01 | All 27 encode/decode vectors pass | Automated test output |
| VSL-T02 | Primary puzzle returns `++0` | Automated test output |
| VSL-T03 | Each puzzle example returns the specified total and answer | Automated test output |
| VSL-T04 | Invalid symbols and widths are rejected | Negative test output |
| VSL-T05 | Unequal rows and invalid weights are rejected | Negative test output |
| VSL-T06 | Out-of-range totals are rejected | Boundary test output |
| VSL-T07 | Explanation equals the arithmetic result | Assertion output |
| VSL-T08 | Progress stays in selected local workspace | Filesystem test evidence |
| VSL-T09 | No network or code execution path is introduced | Source review and test evidence |

A test is complete only when run against the exact commit under review. A written test contract or fixture alone is not a passing test.

## 8. Build sequence

1. Implement a pure arithmetic module with no filesystem or network dependency.
2. Add unit tests consuming the golden vectors.
3. Add bounded puzzle-manifest validation.
4. Add explanation generation.
5. Add local progress storage behind an explicit workspace boundary.
6. Run tests on Node.js 20+ and record exact commit, command, result, and environment.
7. Separately verify iSH/iPadOS compatibility before claiming an installable iSH package.

## 9. Current status

**Specified:** arithmetic representation, golden vectors, negative cases, progress-data limits, and acceptance requirements.

**Not implemented or verified:** arithmetic runtime, puzzle UI, persistence, iSH installation, device compatibility, and automated test execution.
