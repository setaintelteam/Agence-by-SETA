# VERA SETA 1 — Deterministic Puzzle Engine Architecture 001

- **Record:** VERA-SETA-1-PE-001
- **Version:** 1.0.0
- **Status:** Architecture and implementation contract; not implemented
- **Package:** `vera-seta-1`
- **Product ID:** `SETA-IDEV-SW-0001`
- **Related acceptance contract:** `docs/operations/VERA-SETA-1-ARITHMETIC-ACCEPTANCE-001.md`
- **Foundation content:** `examples/ish/vera-seta-foundation-puzzle-pack-1.0.0.json`

## 1. Purpose and boundary

Specify a small, deterministic puzzle engine that can later power VERA SETA 1 in an iSH/iPadOS-compatible local workflow. This document defines module boundaries, data flow, behavior, failure handling, and evidence required for acceptance.

This is a design contract only. It does not add executable code, install an iSH package, establish device compatibility, or claim that tests pass. The engine must not require changes to the existing ISH runtime or application surface as part of this documentation milestone.

## 2. Design principles

1. **Deterministic:** the same validated pack, selection state, and answer produce the same result.
2. **Local-first:** puzzle content and progress work without network access.
3. **Pure core:** arithmetic, validation, selection, scoring, and explanation logic do not perform filesystem or network operations.
4. **Bounded input:** enforce explicit limits on file size, puzzle count, string length, dimensions, and trit width before processing.
5. **Fail closed:** malformed content or progress data must not be treated as a correct answer or silently rewritten.
6. **Explainable:** every arithmetic answer can be traced to its exact integer operations.
7. **User-controlled progress:** persistence is optional and limited to a workspace explicitly selected by the user.
8. **No capability claims:** puzzle scores describe completion only; they do not measure intelligence, health, pineal activity, or superhuman capability.

## 3. Logical module map

| Module | Responsibility | Side effects |
|---|---|---|
| Pack Loader | Read a supplied puzzle-pack document and enforce byte/record limits | None in pure core; adapter supplies bytes |
| Manifest Validator | Validate version, IDs, levels, types, fields, choices, and bounds | None |
| Symbol Codec | Normalize approved input, decode and encode balanced ternary | None |
| Puzzle Selector | Filter and select the next puzzle by level and deterministic cursor | None |
| Answer Checker | Compare normalized user input with canonical answer | None |
| Difficulty Controller | Apply explicit progression rules based on completion history | None |
| Explanation Builder | Return stored or generated worked explanation | None |
| Progress Ledger | Validate and serialize minimal progress records | Pure encode/decode; storage adapter performs local I/O |
| Presentation Adapter | Display prompt, choices, result, explanation, and progress | UI only; no policy decisions |

The presentation adapter must not contain a second arithmetic implementation. All correctness decisions belong to the pure core.

## 4. Data flow

1. A caller supplies a bounded puzzle-pack document.
2. The validator checks schema version, required fields, unique puzzle IDs, known levels/types, and per-type constraints.
3. The selector receives the validated pack, requested level, and deterministic cursor state.
4. The presentation layer displays the selected puzzle without altering its answer key.
5. The answer checker normalizes only explicitly permitted input forms and compares against the canonical answer.
6. The scoring/progression controller records a completion result or retry result in memory.
7. The explanation builder returns the puzzle's worked explanation and, where applicable, arithmetic breakdown.
8. If the user enabled persistence and selected a workspace, the storage adapter writes a validated progress snapshot atomically.
9. On the next launch, a valid progress snapshot may be loaded; invalid or incompatible data produces a visible recovery state and is not silently accepted.

## 5. Canonical input and answer rules

### 5.1 Balanced-ternary symbols

Canonical machine symbols are ASCII `-`, `0`, and `+`, representing −1, 0, and +1. Unicode minus `−` may be accepted only through a documented, explicit normalization step. Other visually similar characters must be rejected.

For a fixed-width three-trit value, weights are `[9, 3, 1]` and the representable integer range is −13 through +13.

### 5.2 Answer types

- **Choice answer:** compare the selected choice ID/value with the canonical answer.
- **Integer answer:** parse a strict signed base-10 integer; reject whitespace-only, fractional, exponent, and trailing-text forms.
- **Trit-string answer:** normalize the approved minus glyph, validate exact width and alphabet, then compare canonical strings.
- **Pattern answer:** compare exact canonical symbol values; do not use fuzzy matching.

No answer type may execute user-supplied expressions, scripts, shell commands, or formulas.

### 5.3 Feedback

A correct answer returns `correct=true`, the puzzle ID, score delta, and explanation. An incorrect but valid answer returns `correct=false`, a retry-allowed state, and a non-revealing hint only when the puzzle explicitly defines one. Invalid input returns a validation error and does not increment completion or award points.

## 6. Deterministic selection and progression

### 6.1 Selection

- Filter puzzles by requested level and any explicitly requested puzzle type.
- Sort eligible puzzles by their stable puzzle ID using ordinal string order.
- Select the item at `cursor mod eligible_count`.
- Advance the cursor only after a puzzle is completed or explicitly skipped by the user.
- An empty eligible set returns `NO_ELIGIBLE_PUZZLE`; it must not silently fall back to another level.
- The same pack version, filters, and cursor must select the same puzzle.

No time-based, network-based, hidden-random, or biometric input may influence selection.

### 6.2 Difficulty progression

The initial progression policy is deliberately simple:
- Start at NANO unless the user explicitly chooses another available level.
- Advance NANO → MICRO → FLUIDIC only after all puzzles in the current level are completed.
- A wrong answer permits a retry and does not lower a level.
- A user may manually choose any available level; progression must not lock content.
- No speed bonus, streak pressure, punitive reset, or inferred ability score is allowed.

The controller must return a reason code for every level transition, such as `LEVEL_COMPLETED`, `USER_SELECTED_LEVEL`, or `NO_TRANSITION`.

## 7. Progress ledger model

A progress snapshot may contain:
- schema version;
- package ID and package version;
- puzzle-pack ID and version;
- deterministic selection cursor;
- per-puzzle attempt count and completion state;
- optional user-authored note;
- timestamp.

It must not contain health, biometric, location, contact, advertising, or account data. Avoid storing raw answer text when a boolean result and attempt count are sufficient.

The storage adapter must:
- write only inside the user-selected workspace;
- use a temporary file and atomic replacement where supported;
- reject path traversal and unexpected file types;
- preserve the previous valid snapshot if a write fails;
- report missing, unwritable, corrupt, or incompatible storage clearly;
- never silently select a different directory or enable network sync.

If persistence is unavailable or declined, the engine remains usable for the current session with in-memory progress.

## 8. Error model

| Code | Meaning | Required behavior |
|---|---|---|
| `PACK_TOO_LARGE` | Pack exceeds configured byte limit | Reject before parsing |
| `PACK_INVALID` | JSON or manifest structure is invalid | Reject pack; no progress write |
| `DUPLICATE_PUZZLE_ID` | Puzzle IDs are not unique | Reject pack |
| `UNKNOWN_PUZZLE_TYPE` | Type has no registered validator | Reject affected pack |
| `INVALID_SYMBOL` | Trit contains an unapproved character | Reject answer; no score |
| `INVALID_WIDTH` | Trit width violates puzzle contract | Reject answer; no score |
| `ANSWER_OUT_OF_RANGE` | Result cannot fit requested trit width | Return bounded arithmetic error |
| `NO_ELIGIBLE_PUZZLE` | Selection filter yields no puzzles | Ask caller to change filter |
| `PROGRESS_CORRUPT` | Stored progress cannot be validated | Preserve file; offer reset/export path |
| `WORKSPACE_UNAVAILABLE` | Selected local workspace cannot be used | Continue in memory or stop persistence |

Errors must be structured and stable enough for tests. Error messages must not expose absolute paths or unrelated private data.

## 9. Resource limits

Initial implementation must define and test conservative configurable limits before parsing. Proposed starting limits (subject to implementation review):
- pack document: 1 MiB maximum;
- puzzles per pack: 500 maximum;
- puzzle ID: 80 characters maximum;
- prompt and explanation: 4,000 characters each maximum;
- choice count: 12 maximum;
- trit width: 1–18 for the general codec, with the foundation pack using width 3;
- grid dimensions: 16 × 16 maximum.

Exceeding a limit must return a deterministic validation error. These are software input limits, not hardware performance claims.

## 10. Test contract

| ID | Test | Required evidence |
|---|---|---|
| PE-T01 | Valid foundation pack loads with eight unique puzzle IDs | Automated assertion |
| PE-T02 | Duplicate IDs, unknown types, missing fields, and malformed JSON fail closed | Negative tests |
| PE-T03 | All 27 three-trit golden vectors round-trip | Automated assertion |
| PE-T04 | Unicode minus normalization accepts only the explicitly allowed glyph | Positive and negative tests |
| PE-T05 | Primary arithmetic puzzle returns `++0` | Automated assertion |
| PE-T06 | Selection order is stable for identical pack/filter/cursor inputs | Repeatability test |
| PE-T07 | Empty filters return `NO_ELIGIBLE_PUZZLE` | Automated assertion |
| PE-T08 | Progression advances only after current-level completion | State-transition tests |
| PE-T09 | Incorrect and invalid answers do not award completion points | Negative tests |
| PE-T10 | Explanation values reconcile with computed answers | Arithmetic assertions |
| PE-T11 | Corrupt/incompatible progress is not silently overwritten | Storage-adapter test |
| PE-T12 | Workspace boundary rejects path traversal and does not fall back elsewhere | Filesystem test |
| PE-T13 | Pure core imports and runs without network or shell dependencies | Source review and isolated test |
| PE-T14 | Resource limits reject oversized packs and dimensions | Boundary tests |

A test is accepted only with command, environment, exact commit SHA, and actual result recorded. A specification or fixture is not test execution evidence.

## 11. Implementation sequence

1. Implement the pure symbol codec and arithmetic functions.
2. Implement pack validation with explicit resource limits.
3. Implement deterministic selection and answer checking.
4. Implement progression and explanation results.
5. Add unit and negative tests against the existing golden vectors and foundation pack.
6. Implement progress serialization and a separately reviewed local storage adapter.
7. Run repository tests on a supported Node.js version.
8. Separately assess iSH/iPadOS constraints and perform device verification before making compatibility or installation claims.

## 12. Out of scope

- Modifying the ISH runtime, mod menu, or authorization policy.
- Network sync, accounts, telemetry, analytics, ads, or background services.
- Arbitrary code execution or user-authored executable puzzles.
- Medical, cognitive diagnosis, intelligence scoring, pineal activation, or superhuman capability claims.
- Physical nanoscale measurement or hardware integration.
- Package installation, App Store distribution, or device performance claims.

## 13. Milestone 004 completion criteria

This documentation milestone is complete when this architecture contract is committed to the existing research branch and referenced by the package specification. It does not mark the engine implemented, tested, installed, or device-verified.
