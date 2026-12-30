# ARK / Book-OS Local Acceptance Contract 001

**Status:** Test contract; not a claim that all listed tests exist or pass.  
**Target branch:** `research/human-canine-vitalistics-ark-online-001`  
**Scope:** Documentation and test-contract work only.  
**Controls:** No main writes, no merge, no PR #15/#16 edits, no Make operations, no new spending.

## 1. Purpose and maturity boundary

This contract turns the current ARK Online local foundations into explicit acceptance criteria. The inspected repository contains a command parser/arithmetic module, an in-memory book index, bounded local Markdown retrieval, and focused Node test files. These are local components, not a hosted Book-OS service.

Current maturity must remain evidence-based:

- **Implemented in repository:** deterministic parser/arithmetic functions, read-only in-memory catalogue operations, bounded Markdown excerpt reader.
- **Implemented as tests:** basic command parsing/arithmetic, catalogue lookup/draft-only PUSH, Markdown path/range/size checks.
- **Not established by these modules:** persistent storage, authenticated identity, server-side authorization, durable audit history, public API, remote sync, production reader UI, deployment or iPad execution.
- **Not a health or veterinary product:** numeric outputs are calculations only and do not establish biological validity, diagnosis, treatment efficacy or longevity benefit.

## 2. Test execution contract

The package declares Node.js >=20 and uses Node's built-in test runner. Dependencies are declared in `package.json`; the ARK test files shown below import local modules and use `node:test`.

From a clean checkout of the exact target SHA:

```sh
node --version
npm --version
npm ci --ignore-scripts --no-audit --no-fund
node --test tests/ark-online/command-engine.test.mjs
node --test tests/ark-online/book-index.test.mjs
node --test tests/ark-online/markdown-retrieval.test.mjs
node --test tests/ark-online/*.test.mjs
npm test
```

Use `npm ci` only when a lockfile is present and committed. If the repository has no lockfile, record that reproducibility gap and use the package manager's supported install command without claiming lockfile-based reproducibility. Capture runtime versions, exact commit SHA, command, exit status, test counts and workflow/run URL. A test file's presence is not a passing test result.

The target iSH environment is not presumed to support Node.js >=20. If it does not, use iSH for supported shell/documentation tasks and a compatible CI runner for Node tests. Record the split honestly.

## 3. Acceptance matrix

### ARK-CMD — command parser

| ID | Requirement | Existing coverage | Required acceptance |
|---|---|---|---|
| CMD-01 | Empty, whitespace and non-string input rejected | Empty string and basic unsupported command coverage | Add explicit whitespace/non-string cases |
| CMD-02 | Only allow-listed commands accepted | Unknown command covered | Verify every allow-listed command's argument shape |
| CMD-03 | Quoted FIND phrases preserved | Covered | Add escaped quote behavior or explicitly reject unsupported escaping |
| CMD-04 | Assignment syntax is strict | Malformed assignment covered | Test empty values, invalid keys, duplicate keys, equals inside values |
| CMD-05 | Required identifiers/arity enforced | COMPARE basic shape covered | Test missing/extra IDs for OPEN/PULL/LINK/VERIFY/COMPARE |
| CMD-06 | PUSH remains draft-only | Covered | Assert parser output cannot imply commit or external side effect |
| CMD-07 | REPORT/EXPORT options parsed but not executed | Parser supports shape | Test malformed options; execution remains unsupported until separately implemented |

### ARK-MATH — deterministic arithmetic

| ID | Requirement | Existing coverage | Required acceptance |
|---|---|---|---|
| MATH-01 | Only allow-listed operations run | Unsupported op covered | Cover all declared operations and unknown operation casing |
| MATH-02 | Numeric inputs are finite | NaN covered | Add Infinity, -Infinity, blank, malformed and overflow-result cases |
| MATH-03 | Division by zero rejected | Covered | Test positive and negative zero |
| MATH-04 | RATE duration must be positive | Zero covered | Test negative and malformed duration |
| MATH-05 | Additive operations enforce explicit unit compatibility when units are supplied | BALANCE mismatch covered | Cover ADD, SUBTRACT and DELTA; missing/partial unit declarations |
| MATH-06 | Multiplication/division unit composition is explicit | Basic code path exists | Test both units, one missing unit, and expected output notation |
| MATH-07 | BALANCE requires consistent units | Matching/mismatching units covered | Test each missing unit field and numeric boundary values |
| MATH-08 | Outputs do not imply biological validation | Status string exists | Assert status label remains non-clinical and non-biological |

### ARK-INDEX — catalogue and draft workflow

| ID | Requirement | Existing coverage | Required acceptance |
|---|---|---|---|
| IDX-01 | Input must be an array | Not shown in inspected test file | Add invalid top-level input tests |
| IDX-02 | Each book has unique non-empty ID and title | Duplicate ID covered | Add blank/missing ID and title cases |
| IDX-03 | Catalogue list and pull do not expose mutable internal objects | Shallow copies exist | Test caller mutation cannot alter stored top-level fields |
| IDX-04 | FIND requires all normalized terms | Basic match covered | Test case/whitespace, no match, empty query and tag/section matches |
| IDX-05 | Unknown IDs return not_found | pull null covered | Test command-level not_found response |
| IDX-06 | PUSH returns uncommitted draft only | Covered | Assert committed=false and authorized review required; no persistence |
| IDX-07 | Unsupported commands are rejected | EXPORT covered | Cover REPORT, CALC, COMPARE and unknown command execution boundaries |

### ARK-READ — bounded Markdown retrieval

| ID | Requirement | Existing coverage | Required acceptance |
|---|---|---|---|
| READ-01 | Only relative Markdown paths accepted | Traversal, absolute, extension, Windows drive-relative covered | Add UNC and mixed-separator cases |
| READ-02 | Resolved target remains under configured root | Symlink escape covered | Add symlinked parent-directory escape and root edge cases |
| READ-03 | Dot, empty and null-byte path segments rejected | Dot segments covered | Add repeated separators and null byte cases |
| READ-04 | Only regular files are returned | Code checks regular file | Add directory/non-regular target case |
| READ-05 | Byte and line limits are bounded | Oversize and maxLines covered | Add invalid numeric types, zero, negative, hard max and exact-boundary tests |
| READ-06 | startLine is valid and within document | Beyond-end covered | Add non-integer, zero, negative and last-line tests |
| READ-07 | Excerpt metadata is correct | Basic excerpt covered | Test exact byte boundary, final line without newline and truncation=false |
| READ-08 | File replacement/race does not bypass safety checks | O_NOFOLLOW and realpath checks exist | Add feasible race/symlink regression tests; document platform limits |

## 4. Security and correctness gates

1. No command may call `eval`, execute arbitrary source, spawn a shell, access a network endpoint or write persistent data through these local modules.
2. Retrieval must reject path traversal and resolved paths outside the configured book root.
3. Resource limits must be validated before file reads.
4. PUSH remains a draft descriptor only. It must not become a write until identity, server-enforced authorization, durable versioning, audit history and independent review exist.
5. Unknown commands, operations, fields and record types must fail closed.
6. Test fixtures must be synthetic and must not contain real personal, human-health, canine-health or patient records.
7. Arithmetic tests establish software behavior, not the validity of the input data or the biological meaning of an output.

## 5. Suggested next test-only increment

After a clean exact-head test run, add only the missing negative and boundary tests identified above. Keep source behavior unchanged in this documentation-only phase. If a test exposes a defect, record it as a finding and request explicit scope approval before changing implementation files.

Priority order:
1. Parser malformed-input and duplicate-assignment cases.
2. Arithmetic non-finite, partial-unit and zero-boundary cases.
3. Catalogue immutability and invalid-record cases.
4. Markdown path, limit and boundary cases.

## 6. Evidence record template

For each execution, record:

- Branch and exact commit SHA:
- Runner / OS:
- Node version:
- Package manager version:
- Dependency install command and result:
- Test command:
- Passed / failed / skipped:
- Test count:
- Failure summary and linked log:
- Workflow or run URL:
- Reviewer:
- Follow-up issue or approved change:

## 7. Completion rule

A matrix item is **PASS** only when its test exists, has been executed on the recorded exact SHA, and the run result is available. Mark items **NOT RUN**, **FAIL**, or **BLOCKED** otherwise. Do not convert planned tests into completed coverage, and do not describe the ARK local foundation as a complete Book-OS product.
