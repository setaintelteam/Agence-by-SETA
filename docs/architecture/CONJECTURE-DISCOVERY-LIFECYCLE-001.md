# Conjecture Discovery and Research Lifecycle 001

**Status:** L2 specification  
**Sprint:** SPRINT-007  
**Purpose:** Define a bounded, evidence-preserving loop for generating, testing and reviewing new conjectures.

## 1. Lifecycle

`PROPOSED → NORMALIZED → QUEUED → SEARCHING → REVIEW_REQUIRED → ACCEPTED_AS_CONJECTURE`

Alternative terminal or holding states:
- `COUNTEREXAMPLE_FOUND`
- `FORMALLY_VERIFIED`
- `REJECTED_DUPLICATE`
- `UNRESOLVED`
- `CANCELLED`
- `RESOURCE_LIMIT_REACHED`

The lifecycle records research state; it does not grant truth. A conjecture becomes PROVEN only through the independent verifier contract and a valid formal proof record.

## 2. Inputs

A discovery task declares:
- a well-formed question or proposition;
- domain and definitions;
- explicit assumptions;
- source books and evidence references;
- generation strategy and model revisions, if any;
- operation allowlist;
- search domain and finite bounds;
- CPU, memory, wall-clock and output limits;
- duplicate-detection key;
- review requirements.

## 3. Candidate generation

Agents may propose candidates by:
- generalizing patterns from known theorems;
- testing boundary cases;
- combining definitions or previously verified lemmas;
- analyzing counterexamples to existing conjectures;
- identifying gaps or incompatible assumptions in research records.

Generated text is untrusted. The orchestrator normalizes notation, checks references, and queues candidates for independent evaluation. Agents may not alter the status of prior records.

## 4. Bounded testing

Every search states exactly what was tested. A finite result must include:
- domain and interval or sample space;
- exact count or coverage when known;
- algorithm and version;
- deterministic seed where relevant;
- resource bounds;
- output and counterexample artifacts;
- known blind spots.

Finding one valid counterexample can disprove a universal claim. Failing to find a counterexample in a finite search does not prove a universal claim.

## 5. Counterexample handling

Counterexamples are retained as first-class evidence. A minimizer may attempt to find a smaller counterexample, but the original witness is preserved. The minimized witness is revalidated against the original proposition and assumptions before it is attached to a DISPROVEN record.

## 6. Deduplication and review

Deduplication compares normalized proposition, domain, assumptions and referenced definitions. Similarity scores can suggest duplicates but cannot silently merge records. A human reviewer resolves ambiguous equivalence, scope changes and publication decisions.

## 7. Continuous evolution

The discovery queue can use accepted conjectures, verified lemmas and counterexamples to propose new work. It must not automatically rewrite canonical books. Publication occurs only after review, provenance capture, schema validation and a new immutable package version.

## 8. Safety and resource controls

- Hard quotas for task count, depth, runtime, memory and artifact size.
- Cancellation and checkpoint support.
- No arbitrary code execution from book text or model output.
- No external publishing or paid inference by default.
- No autonomous changes to permissions, trusted verifiers or model approval status.
- Stop and record failures rather than silently retrying without bounds.

## 9. Maturity

This is an L2 workflow specification. It does not establish an implemented autonomous discovery engine, a complete inventory of human knowledge, or the ability to prove arbitrary statements.
