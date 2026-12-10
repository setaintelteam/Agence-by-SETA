# TRINE Trit ALU Implementation Record — 2026-12-09

Added a native full-adder cell and a fixed-width ripple-carry word adder.

- `src/trine/alu.mjs`: full-adder cell, complete 27-row truth table, 27-trit default ripple adder, signed overflow rejection, and BigInt reference cross-check.
- `tests/trine/alu.test.mjs`: full truth-table invariant, known carry cases, broad signed comparison range, TAM boundaries, and invalid input cases.
- `docs/trine/TRINE-TRIT-ALU-V1.md`: rule and scope.

The Make scenarios 7209261 (full-adder cell), 7209267 (three-trit arithmetic unit), and 7209279 (ALU) were observed inactive by structural inspection. Detailed module expressions could not be retrieved due to Make rate limiting. This implementation is independently specified and must not be represented as proven parity with those scenarios.
