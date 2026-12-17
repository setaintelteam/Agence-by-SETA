# Resonance Comparison Reference 001

**Version:** 1.0.0
**Maturity:** L2 contract; L3 reference implementation.

## Purpose

Define an inspectable score for comparing two semantic units when their feature schema, encoder identity and vector dimension match.

## Components

1. **Feature similarity:** cosine similarity transformed from [-1, 1] to [0, 1].
2. **Phase alignment:** circular phase difference transformed to [0, 1], where aligned phases score 1 and opposite phases score 0.
3. **Frequency affinity:** relative frequency difference transformed to [0, 1] using 1 / (1 + relative difference).

The combined score is a weighted arithmetic mean. Default weights are 0.60 feature, 0.25 phase and 0.15 frequency. All component scores and weights are returned; callers can change weights explicitly.

## Interpretation

This is a proposed computational similarity heuristic. The word *resonance* names the combination of signal-inspired features; the score is not evidence of a physical resonance phenomenon, semantic truth, consciousness or increased intelligence.

## Limits

- Vectors must have equal non-zero dimensions and matching encoder/schema IDs.
- All feature values must be finite integers in the declared range.
- Phase is expressed in radians; frequency is positive Hz.
- Zero-norm vectors produce a stable validation error rather than an invented similarity.
- This reference uses ordinary CPU floating-point arithmetic for normalized scores. Exact integer storage remains separate.

## Evaluation

Compare against cosine-only retrieval and lexical/embedding baselines on held-out tasks. Measure ranking quality, answer quality, calibration, latency and memory. Do not adopt the heuristic based on synthetic examples alone.
