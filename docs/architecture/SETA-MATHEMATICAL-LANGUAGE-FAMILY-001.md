# SETA Mathematical Language Family 001

**Document ID:** SETA-MLF-001  
**Status:** L2 architecture; inventory is a governed proposal, not a claim that every language is implemented.  
**Owner:** Agence by SETA / SETA Mathematics  
**Cost posture:** $0 new spending; repository-only and offline-first.

## 1. Mission

Define one interoperable family of mathematical and computational languages for Agence, SETA LLMs, ATLAS and future vGPU workloads. Reuse existing arithmetic, verification, Book-OS, model-evaluation and authorization foundations rather than creating parallel registries or incompatible number systems.

Separate five concerns:
- Languages and semantic systems express computations.
- Arithmetic engines execute numerical operations.
- A typed Mathematical Intermediate Representation (MIR) connects languages and engines.
- Verifiers check outputs, invariants, bounds and proof obligations.
- Schedulers place eligible workloads on qualified execution resources.

## 2. Foundational systems

### TRINE — balanced-ternary arithmetic language

TRINE uses balanced ternary digits minus, zero and plus, with positional values in powers of three. Its research direction includes BigInt-backed reference arithmetic, fixed-point concepts, expression parsing, TAM word design and conformance vectors. The current prototype work is on separate unmerged Sprint 018 PR #43; do not represent it as merged or release-ready.

Requirements:
- Canonical integer encoding and decoding.
- Signed range, overflow behavior and canonical zero.
- Separate exact integer, fixed-point and approximate numeric types.
- TAM word width, trit ordering, serialization and versioning before ABI stability claims.
- Round-trip, boundary, malformed-input and differential tests.
- Treat ternary as a representation option, not an assumed speed or energy advantage.

### TRIKA — three-valued logic and effect language

TRIKA uses TRUE, FALSE and UNKNOWN/UNDETERMINED, with proposed effect, visibility, ownership and capability-isolation concepts.

Requirements:
- Publish truth tables for NOT, AND, OR, implication and equality.
- Distinguish unknown evidence from false evidence.
- Model missing, conflicting and not-applicable data explicitly where needed.
- Authorization is fail-closed: UNKNOWN never grants a capability.
- Separate pure expressions from effects and host capabilities.
- Require explicit visibility, capability and effect declarations.
- Prevent model-generated text from granting itself tools or permissions.

TRIKA logic is not identical to balanced-ternary arithmetic and does not imply a third physical voltage state.

## 3. Proposed language and profile family

Names are provisional pending namespace, collision and trademark review.

| ID | Name | Role | Initial scope |
|---|---|---|---|
| TRINE | TRINE | Numerical language | Balanced-ternary values, arithmetic and typed expressions |
| TRIKA | TRIKA | Logic/effect language | K3 logic, evidence states, capabilities and isolation |
| BINARA | BINARA | Binary compatibility profile, not a competing CPU language | Bit-level interchange, binary ABI and hardware adapters |
| DECIMA | DECIMA | Numerical language | Exact base-10 values, scale, rounding and money-safe operations |
| RATIO | RATIO | Numerical language | Canonical arbitrary-precision fractions |
| INTERVA | INTERVA | Numerical language | Enclosures, bounds and uncertainty propagation |
| VECTRA | VECTRA | Numerical language | Shape-safe vectors, matrices, tensors and batched operations |
| SYMBOLA | SYMBOLA | Mathematical language | Expressions, rewriting, algebra and equivalence obligations |
| STOCHA | STOCHA | Mathematical language | Distributions, estimators, sampling and stochastic processes |
| DIMEN | DIMEN | Scientific language | Units, dimensions, conversions and dimensional consistency |
| MODULA | MODULA | Mathematical language | Residue classes, modular operations and number theory |
| GEOMETRA | GEOMETRA | Mathematical language | Coordinates, transformations, geometric predicates and spatial data |
| CALCULA | CALCULA | Mathematical language | Derivatives, integrals, ODE/PDE expressions and numerical methods |
| OPTIMA | OPTIMA | Mathematical language | Linear/nonlinear optimization, constraints and objective functions |

BINARA is deliberately an interoperability profile. Binary remains the dominant physical execution and interchange substrate; we should not invent a second binary language just to complete a naming set.

## 4. Shared Mathematical Intermediate Representation

Every language lowers into a versioned, typed MIR before cross-engine execution.

Minimum fields:
- IR version, operation ID, operation and numeric domain.
- Typed operands with canonical serialization.
- Shape and dimension metadata where applicable.
- Precision, rounding and overflow policy.
- Input bounds and resource budget.
- Provenance references and source-language version.
- Declared effects and required capabilities.
- Expected result type and verification obligations.

MIR rules:
1. No implicit conversion between exact and approximate domains.
2. No silent loss of scale, unit, sign, precision or uncertainty.
3. Every conversion is explicit and testable.
4. Unknown values remain explicit; never coerce them to zero or false.
5. Resource limits are checked before execution.
6. MIR is data, never executable host code.
7. Results record engine/version, inputs, policy, output and verification status.

## 5. Interoperability and execution model

User task -> identity/data policy -> typed MIR -> TRINE/TRIKA or domain DSL -> arithmetic engine -> independent verification -> evidence/provenance record -> ATLAS scheduler when qualified.

The target diagram is logical, not a claim that all components are connected. Initial execution remains deterministic, local/offline and bounded. ATLAS must not claim physical GPU execution without measured evidence on identified hardware.

## 6. LLM integration contract

LLMs propose typed operation requests; prose generation is not authoritative computation. Requests include task/operation IDs, canonical typed operands, model revision and prompt ID when available, permitted capabilities, numeric domain, precision policy, timeout, step and output-size budgets.

The arithmetic service returns structured status, result, domain, engine, verification, provenance and limitations. Invalid, unsupported, unauthorized or over-budget requests fail closed. The model may explain a verified result but cannot alter its value.

## 7. Maturity and evidence labels

- proposed: concept only.
- specified: normative contract drafted and reviewed.
- prototype_on_parallel_branch: code exists on an unmerged branch or PR.
- implemented_unverified: code exists but required tests have not passed.
- tested: exact commit has automated test evidence.
- verified: independent verification criteria passed.
- production_qualified: security, reliability, operations and deployment gates independently satisfied.

A document's existence does not promote maturity. Parallel PRs remain visible until merged or superseded.

## 8. Security and correctness

Default-deny capabilities; explicit effect boundaries; no arbitrary source evaluation in the initial runtime; bounded integers, recursion, expression depth, tensor dimensions, memory estimates and execution steps; explicit divide-by-zero, overflow, underflow, rounding and invalid-unit behavior; independent recalculation for high-impact results; differential tests against established references; proof claims scoped to a trusted proof kernel; license and attribution review for imported assets.

## 9. Non-goals

No claim that ternary hardware is faster or more energy-efficient than binary; no replacement of CUDA, LLVM, Rust, Python, Julia, NumPy, JAX or established libraries without measured justification; no universal-knowledge claim; no live model training, paid inference, production financial posting or physical vGPU deployment; numerical verification does not prove empirical or clinical validity.

## 10. Acceptance gates

1. Registry schema and invariants validate.
2. Every language has a versioned specification, type model, conversion policy and conformance vectors.
3. Every engine has domain semantics, limits and positive/negative tests.
4. MIR conversion tests are differential and loss-aware.
5. LLM adapter rejects malformed, unauthorized and over-budget requests.
6. CI passes on the exact branch head.
7. Independent review finds no duplicate engine, unsafe conversion or unsupported maturity claim.
