# SETA RALM-XT Evaluation Protocol 001

**Status:** L1 evaluation plan; no results reported.  
**Version:** 0.1.0-draft.

## 1. Research question

Do structured semantic-state representations, resonance features and SETA arithmetic operations improve defined tasks over comparable conventional and non-resonant baselines under equivalent data, compute and evaluation conditions?

## 2. Model conditions

- **B0 — Conventional baseline:** small conventional language model with ordinary token-based internal sequence processing.
- **B1 — Structured non-resonant:** same task/data budget and comparable model capacity, using RSU/world-state representations without resonance features.
- **B2 — Resonance-enabled:** B1 plus SRA-derived features and resonance interaction kernels.
- **B3 — Arithmetic ablation:** controlled numeric-kernel variants (standard integer/floating point, fixed point, balanced ternary where appropriate).
- **B4 — Swarm ablation:** single-agent and multi-agent variants with matched total compute and communication budgets.

Record parameter counts, data exposure, training steps, context/memory budgets and compute for each condition. Avoid unfair comparisons that give one model more resources.

## 3. Task suites

- Semantic parsing and relation extraction with ambiguity labels.
- Entity/coreference resolution across long interactions.
- Temporal ordering and state-change tracking.
- Contradiction detection and calibrated uncertainty.
- Mathematical exactness and unit consistency.
- Periodic-signal classification and phase/frequency estimation.
- Simulation transition validity against deterministic reference engines.
- Digital-reality command precondition and permission checking.
- Swarm task completion, duplicate work, disagreement and failure recovery.
- Natural-language response quality and groundedness.

## 4. Metrics

- task accuracy and macro-F1 where appropriate;
- calibration error and selective risk;
- relation precision/recall;
- temporal consistency and contradiction rate;
- numerical error and invariant violations;
- simulation agreement with reference output;
- unauthorized-command rejection rate;
- swarm success, latency, communication overhead and duplicate work;
- human-rated response usefulness, factuality and clarity;
- CPU time, wall time, peak memory and energy only where measured.

## 5. Experimental controls

- freeze datasets and splits before evaluation;
- remove training/test leakage;
- publish seeds, versions and preprocessing;
- use identical input evidence and comparable compute budgets;
- run multiple seeds where stochastic;
- report confidence intervals and negative results;
- include resonance-disabled ablations;
- compare with simple correlation and Fourier baselines;
- distinguish synthetic benchmark success from real-world generalization.

## 6. Acceptance and claim policy

A claim that resonance improves intelligence requires replicated improvement on predeclared tasks, not only a visually compelling waveform or one selected example. A claim of efficiency requires measured resource use on a named CPU/backend. A claim of model capacity requires generalization tests; addressable position counts are not capacity metrics.

No results are claimed by this document.
