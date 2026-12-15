# SETA Resonance Evidence Register 001

**Document ID:** SRI-EVIDENCE-001  
**Status:** Preliminary literature intake; claims are publisher/author reported unless independently replicated.  
**Review date:** 2026-12-14.

## Evidence handling rules

- A preprint, SSRN paper, repository or Zenodo upload is not equivalent to peer-reviewed validation.
- A source's reported benchmark is not an independent reproduction.
- Separate the paper's measured result from its interpretation and its proposed future implications.
- Verify licensing before copying code, datasets, diagrams, weights or substantial text.
- Record the exact version and commit used in any reproduction.

## Initial source register

| ID | Work | Source type and date | What it contributes | Evidence limits / next action |
|---|---|---|---|---|
| SRI-SRC-001 | Zhou et al., *Fully Analog Resonant Recurrent Neural Network via Metacircuit* / R²NN | arXiv:2604.17277, 2026; accompanying GitHub repository | Coupled local resonators, recurrent memory, frequency-selective routing; authors report tactile, speech and vibration tasks and temporal parity | Read full paper and supplement; reproduce simulations; inspect dataset provenance, hardware measurements, energy accounting, tolerance and licensing. Not an LLM result. |
| SRI-SRC-002 | Jiang et al., R2NN code repository | GitHub repository, accessed 2026-12-14 | Training scripts, task implementations, LTspice circuits and data restoration instructions | Code and data license must be checked; data files may be hosted separately; reproduce before adopting. |
| SRI-SRC-003 | Huang, Sun and Hu, *Frequency Selective Neural Networks as a Foundation Architecture for Time Series Learning* | arXiv:2608.29012, 2026 | Differentiable Wiener-like filter bank and complex-domain training; authors report UEA and PTB-XL evaluations | Verify preprint/version, data split and leakage controls, baseline parity, code availability and independent results. |
| SRI-SRC-004 | Firoda, *Neural Resonance Architecture: Physically-Grounded Inertial Signal Classification Without Backpropagation-Trained Weights* | SSRN, 2025/2026 revisions | Deterministic band-energy, wavelet and correlation features with a small classifier; author reports UCI HAR results | SSRN manuscript; not peer-reviewed evidence by itself. Reproduce from source data and inspect train/test protocol. |
| SRI-SRC-005 | Ayvazov, *Phase Ontology and Coherent Computation: A Multidimensional Fourier Framework for Resonant Learning* | SSRN / Zenodo, June 2025 | UPA and PhaseCNN proposal, coherence-gradient concept and phase-based representation hypothesis | Early independent work; claims require formal definitions, accessible code, reproducible datasets and independent evaluation. Do not present as established theory. |
| SRI-SRC-006 | Ayvazov, *Unitary Phase Architecture (UPA): Towards Asymptotic Cognition through Resonant Quantum Computation* | SSRN / Zenodo, May 2025 | Additional UPA conceptual proposal | Abstract contains broad speculative claims; extract testable mathematical statements and reject unsupported non-locality or cognition claims. |
| SRI-SRC-007 | Reyes, *Resonance-Confinement Architecture: A Physically Bounded Substrate for Safe Superintelligence* | Zenodo, June 2025 | Proposed bounded wavefield and stability framing, with attached artifacts | Theoretical/independent upload; theorem assumptions and code/results need independent audit. Does not establish safe superintelligence. |

## Source links

- SRI-SRC-001 paper: https://arxiv.org/abs/2604.17277
- SRI-SRC-001 code: https://github.com/jiangtianxi/R2NN
- SRI-SRC-002 dataset DOI cited by repository: https://doi.org/10.5281/zenodo.23998285
- SRI-SRC-003 paper: https://arxiv.org/abs/2608.29012
- SRI-SRC-003 code cited by paper: https://github.com/ad6174hhhh/FSNN
- SRI-SRC-004 SSRN: https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5730422
- SRI-SRC-005 SSRN: https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5296143
- SRI-SRC-005 DOI: https://doi.org/10.5281/zenodo.15682680
- SRI-SRC-006 SSRN: https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5272927
- SRI-SRC-006 DOI: https://doi.org/10.5281/zenodo.15539861
- SRI-SRC-007 Zenodo: https://zenodo.org/records/15659978

## Gaps in the evidence base

1. No cited source demonstrates a resonance-native language model at general language-model scale.
2. No source in this intake establishes a fair end-to-end energy advantage over optimized digital baselines across representative workloads.
3. Physical circuit tolerance, calibration, thermal drift and manufacturing variability need stronger independent reporting.
4. Phase-memory capacity, addressing, update semantics and interference/collision behavior are not yet a common benchmark.
5. No common benchmark currently reconciles spectral models, physical resonators, complex-valued networks and conventional DSP.
6. Broad claims about cognition, non-locality, superintelligence or universal computational superiority remain unproven and are excluded from acceptance criteria.

## Next review actions

- Obtain and read full primary papers and supplements.
- Check repository licenses, dataset licenses and commit history.
- Create a claim-to-evidence matrix with page/figure/table pointers.
- Reproduce one R²NN software task and one FSNN or NRA digital task.
- Independently verify reported metrics and compare against matched baselines.
- Update this register with version, date, replication status and reviewer.
