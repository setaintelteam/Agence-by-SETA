# SETA Arithmetic Proof Record 001

**ID:** SETA-APR-001  
**Version:** 1.0.0  
**Status:** Specification draft; implementation and independent review pending  
**Scope:** Deterministic arithmetic and formally checkable claims

## 1. Purpose and limits

A proof record makes a narrowly stated claim inspectable and reproducible. It records the exact proposition, assumptions, inputs, method, result, verification evidence and limitations. It does not make arbitrary empirical, historical, biological, legal or value claims provable by arithmetic.

A valid derivation proves a conclusion only relative to its stated premises, definitions, model and inference rules. Correct arithmetic cannot establish that an empirical input is true.

## 2. Required record envelope

Every record must identify:

- `proof_id`: stable unique identifier.
- `schema_version`: version of this record contract.
- `claim`: one precise, falsifiable or formally decidable proposition.
- `claim_kind`: `arithmetic_identity`, `inequality`, `unit_relation`, `algorithm_property`, `model_conditional`, or `empirical_hypothesis`.
- `domain`: declared mathematical or applied domain.
- `status`: `DRAFT`, `SUPPORTED`, `VERIFIED`, `REFUTED`, `INCONCLUSIVE`, or `REVIEW_REQUIRED`.
- `assumptions`: explicit premises, definitions, domain restrictions and boundary conditions.
- `inputs`: typed values, units, precision and source/provenance references.
- `method`: named rule set, algorithm, version and ordered derivation steps.
- `result`: conclusion, exact value where applicable, units and precision policy.
- `verification`: independent checker, checker version, reproducible command or test reference, and outcome.
- `counterexamples`: inputs or observations that falsify the claim, or an explicit statement that the search was bounded.
- `uncertainty`: unknowns, measurement error, model limitations and unresolved alternatives.
- `provenance`: author/contributor, creation time, source references, content digest and revision.
- `review`: reviewer identity, independence, scope, date and decision; absent review must be explicit.

## 3. Typed values and arithmetic rules

1. Represent integers exactly; represent rational values as normalized numerator/denominator pairs with a positive denominator.
2. Represent finite decimal quantities as decimal strings plus scale or as exact rationals. Do not silently round through binary floating point.
3. Attach units and dimensions to physical quantities. Reject dimensionally invalid operations unless a declared conversion is applied.
4. Distinguish an exact result from an approximation, estimate, measurement and prediction.
5. State rounding mode, significant-digit policy, overflow behavior and division-by-zero behavior.
6. Missing, unknown, not applicable and zero are distinct states.
7. Every conversion records its factor, source, convention and effective version/date where conventions can change.

## 4. Claim and status semantics

- `DRAFT`: record is incomplete or unreviewed.
- `SUPPORTED`: available derivation/evidence is consistent with the claim, but the declared verification gate is incomplete.
- `VERIFIED`: the stated formal claim passed its declared independent checker and reproducibility requirements. This status is scoped to the recorded assumptions and checker.
- `REFUTED`: a valid counterexample or failed derivation contradicts the claim as stated.
- `INCONCLUSIVE`: available methods or evidence do not decide the claim.
- `REVIEW_REQUIRED`: domain expertise, source validation or safety review is required before stronger status is appropriate.

An empirical hypothesis cannot become an established empirical fact solely because a simulation, equation or internal consistency test passes.

## 5. Derivation and counterexample requirements

Each derivation step must include an input reference, operation/rule identifier, exact operands, output and a short justification. The verifier must reject undeclared operations, malformed expressions, unsupported units, invalid domains and missing assumptions.

For bounded searches, record the search space, bounds, enumeration method and termination reason. “No counterexample found” is not a proof unless the search is exhaustive over a formally defined finite domain and that exhaustiveness is verified.

When a counterexample is found, preserve it and mark the claim `REFUTED`; do not silently edit the original claim. A revised proposition receives a new proof record linked by `supersedes` or `reformulates`.

## 6. Reproducibility and independent verification

A verification bundle should include immutable input fixtures, operation/rule-set versions, exact execution command, runtime and dependency versions, expected output, actual output, checker identity/version and a digest of the bundle. Independent verification must not merely repeat the producer's uninspected output.

A digest detects content changes relative to the digest; it does not prove authorship, truth, correctness or authorization. Signatures and identity attestations require a separately specified trust system.

## 7. Security and governance

- Treat book text, external sources and model-generated content as untrusted input.
- Execute only allow-listed deterministic operations in a resource-bounded environment.
- Do not execute arbitrary code embedded in a proof record.
- Keep private source material and personal data out of public proof fixtures.
- Require independent human review for high-impact health, safety, legal, financial and engineering conclusions.
- Preserve failed proofs, contradictory evidence and historical revisions.
- A model-generated proof is a candidate artifact until an independent checker verifies it.

## 8. Minimum acceptance tests

- Exact integer and normalized-rational arithmetic reproduce expected results.
- Division by zero and invalid domains are rejected with typed errors.
- Incompatible units are rejected; declared conversions reproduce exact factors.
- A deliberately false arithmetic claim is rejected by an independent checker.
- A bounded counterexample search reports its exact bounds and does not overstate exhaustiveness.
- Missing inputs remain unknown rather than being coerced to zero.
- A changed input, operation version or rule-set version invalidates the prior verification bundle.
- An empirical/model-conditional claim cannot be promoted to an unconditional empirical fact by arithmetic validation alone.
- Untrusted embedded code is never executed.
- Revisions preserve the original claim, result and verification history.

## 9. Implementation boundary

This document specifies a record and acceptance contract. It does not claim that a universal theorem prover, empirical truth engine, automated scientific discovery system, quantum computer or production proof registry exists. Implementation requires a versioned schema, canonical fixtures, deterministic verifier, adversarial tests, independent review and reproducible CI evidence.
