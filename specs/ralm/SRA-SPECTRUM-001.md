# SRA-SPECTRUM-001 — Bounded CPU Spectrum Reference

**Version:** 0.1.0-draft. **Maturity:** L3 source implementation added; tests pending.

## Purpose

An inspectable signal-analysis primitive for SETA Resonance Arithmetic. It estimates discrete frequency components from finite real-valued samples. It does not establish physical resonance, causation, intelligence or improved model performance.

## Input

- Real finite-valued sample array or typed array.
- Sample count 2–1,024; callers cannot raise the hard implementation ceiling.
- Positive finite sample rate in hertz.
- Uniform sample spacing assumed.

## Transform

For N samples x[n], the forward DFT is:

`X[k] = Σ(n=0..N-1) x[n] exp(-i 2πkn/N)`

The implementation computes k = 0 through floor(N/2), using direct O(N²) arithmetic.

## One-sided amplitude

- DC and even-N Nyquist bins: |X[k]| / N.
- Other positive-frequency bins: 2|X[k]| / N.
- Frequency: k * sample_rate / N.
- Resolution: sample_rate / N.
- Nyquist: sample_rate / 2.
- Phase: atan2(Im(X[k]), Re(X[k])) under the forward DFT convention.

## Limitations

Rectangular window only; no leakage suppression, zero padding, FFT acceleration, streaming, filtering or multi-channel support. No unit inference or causal interpretation. Floating-point results require tolerances.

## Acceptance

A bin-centred cosine returns expected frequency/amplitude/phase; DC and Nyquist normalization are correct; invalid sample rates, non-finite values and oversized inputs are rejected; CPU and memory costs are measured separately from virtual-device accounting.
