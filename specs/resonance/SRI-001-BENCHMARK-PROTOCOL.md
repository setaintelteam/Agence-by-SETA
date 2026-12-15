# SRI-001 Benchmark Protocol

**Status:** Proposed protocol; no benchmark execution claimed.  
**Version:** 0.1.0.

## 1. Evaluation principle

Evaluate a method only on the task it is designed to solve. Compare methods using the same input data, splits, preprocessing budget, hardware class where possible, and acceptance metrics. Report quality, latency, memory, energy and setup/calibration overhead separately.

## 2. Benchmark tracks

### Track A — Known-answer signal transforms
- Sine waves at known frequencies and phases.
- Multi-tone mixtures and harmonics.
- Impulses, steps, chirps and amplitude-modulated signals.
- Window leakage, aliasing and sampling-rate boundary cases.
- Positive and negative tests for FFT normalization and phase wrapping.

Acceptance: numerical output matches independent analytic/reference values within declared tolerances; units and sampling metadata remain intact.

### Track B — Spectral classification
- Begin with deterministic synthetic classes.
- Add licensed public vibration, audio or inertial datasets only after source/split review.
- Use subject/session-aware splits where records are correlated.
- Compare time-domain and frequency-domain baselines, CNN/TCN/RNN/transformer where appropriate, complex-valued models and resonance-specific models.

Acceptance: held-out metrics, confidence intervals, calibration, confusion matrix, robustness and leakage audit are reported.

### Track C — Temporal memory and phase coupling
- Temporal parity, delayed symbol recall, sequence discrimination and controlled distractor/interference sequences.
- Sweep sequence length, oscillator count, coupling strength, noise and perturbation.
- Measure capacity, recall error, recovery time, stability and catastrophic interference.

Acceptance: pre-registered task thresholds; no unreported task-specific tuning on held-out data.

### Track D — Robustness and drift
- Frequency shift, phase noise, jitter, missing bands, amplitude scaling, sensor offset, thermal/component variation and distribution shift.
- Report performance degradation curves and failure thresholds.

Acceptance: each perturbation has a defined magnitude and reproducible seed.

### Track E — End-to-end cost
- Include sensor conditioning, ADC/DAC, transforms, memory, communication, calibration, control, output and idle power.
- Record hardware model, firmware, toolchain, supply voltage, sampling rate, clock, temperature, measurement instrument and method.
- Report energy per sample/inference, p50/p95 latency, throughput, peak memory, model size and calibration overhead.

Acceptance: measured physical energy is labeled separately from estimated or simulated energy. A circuit simulation is not a hardware measurement.

### Track F — LLM bridge
- Convert bounded signals to typed, provenance-carrying feature envelopes.
- Test whether a language model can correctly explain, compare and query verified outputs.
- Measure token cost, latency and factual consistency separately from the signal model.

Acceptance: no claim of resonance-native language-model cognition; only the tested interface behavior is reported.

## 3. Required baselines and ablations

Baselines: analytic/reference DSP; conventional filter banks; time-domain learned model; spectral learned model; complex-valued model where appropriate; and an available physical resonator implementation when reproducible.

Ablations: remove phase, remove frequency selectivity, remove recurrence, remove coupling, freeze learned filters, replace resonance features with random features, and vary precision.

## 4. Data and statistical protocol

- Publish dataset source, license, version, hash, subject/session split and preprocessing.
- Freeze train/validation/test partitions before model selection.
- Keep test data untouched until the experiment is fixed.
- Use multiple seeds and report mean, dispersion and confidence intervals.
- Record missing data, exclusions and all failed runs.
- Use task-appropriate metrics; accuracy alone is insufficient for imbalanced or safety-relevant tasks.
- Distinguish benchmark performance from real-world deployment evidence.

## 5. Reproducibility envelope

Each run records:
- benchmark ID and protocol version;
- repository commit and clean/dirty state;
- model/algorithm ID and version;
- dataset ID, license, hash and split;
- preprocessing, sampling rate, units and transform conventions;
- parameters, random seeds and software dependencies;
- hardware/backend class and identity;
- wall time, latency, memory, energy method and measured values;
- primary metric, uncertainty and baseline delta;
- warnings, failures, output digest and reviewer.

## 6. Stop conditions

Stop and classify as inconclusive if dataset rights are unclear, splits leak correlated observations, baselines are not reproducible, hardware measurement is not calibrated, results cannot be independently recomputed, or safety/resource bounds are exceeded.
