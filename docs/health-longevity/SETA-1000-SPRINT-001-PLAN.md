# SETA-1000 Research Sprint 001 — Executable Cancer and Longevity Arithmetic

**Status:** Active; prototype delivered, biological validation not started  
**Branch:** `research/seta-1000-simulation-lab-v1`  
**Pull request:** #20 (draft)  
**Execution posture:** no new spending; local/test-only; synthetic inputs only

## Goal

Move the SETA-1000 research books into a reproducible software foundation. Start with exact competing-risk arithmetic and cohort accounting, then progressively add age-dependent hazards, cancer incidence, cell-level clonal evolution, immune surveillance, regeneration, organ reserve, neural function, and environment.

The 1,000-year objective is a hypothesis and stress-test horizon. No model may be tuned to guarantee that result. Simulations must report evidence class and uncertainty and remain open to falsification.

## Workstreams

### S1000-A — Competing-risk arithmetic (P0)
- Implement cause-specific cancer and other-cause hazards.
- Implement interval survival and competing-event probabilities.
- Enforce probability-mass conservation.
- Add seeded reproducible cohort simulation and right-censoring.
- Acceptance: unit tests for invariants, input validation, reproducibility, and cohort accounting.

### S1000-B — Data provenance and calibration (P0)
- Create a parameter registry with units, source, extraction method, population, age range, uncertainty, and license.
- Separate cancer incidence from cancer mortality.
- Select suitable public datasets only after documenting coverage and limitations.
- Acceptance: no parameter enters a human-relevant scenario without traceable source and review.

### S1000-C — Age and tissue dynamics (P1)
- Add age-varying all-cause and cause-specific hazard interfaces.
- Add tissue-specific mutation/clone-state abstractions.
- Keep model components independent and testable.
- Acceptance: transition probabilities valid, calibration targets prespecified, and uncertainty exposed.

### S1000-D — Regeneration and immune trade-offs (P1)
- Model stem-cell reserve, tissue repair, immune surveillance, immune escape, fibrosis, and malignant transformation as separate uncertain processes.
- Acceptance: no perfect repair or perfect immune detection defaults; include adverse trade-offs.

### S1000-E — Whole-human and environment coupling (P2)
- Add organ reserve, cognition/function, disability-free survival, exposures, access, infection, and injury.
- Acceptance: healthspan and quality-of-life outcomes remain distinct from survival.

### S1000-F — Validation and falsification (P0)
- Add property-based tests and comparator models.
- Calibrate only on traceable reference data; validate on held-out/external data.
- Report parameter, stochastic, structural, and data uncertainty.
- Acceptance: reproducible reports include limitations and predeclared failure criteria.

## Initial deliverables

- `src/longevity/competing-risks.mjs`
- `tests/longevity/competing-risks.test.mjs`
- `docs/health-longevity/SETA-1000-SIMULATION-LAB-001.md`

## Next execution sequence

1. Add a versioned parameter schema and synthetic fixture clearly segregated from empirical inputs.
2. Add age-varying hazard interfaces without inventing age-specific human parameters.
3. Add cancer incidence as a separate endpoint from cancer mortality.
4. Define tissue-level clonal-state transition contract and test invariants. (A synthetic, non-clinical toy implementation now exists; it does not represent validated tissue biology.)
5. Add immune surveillance/escape trade-off specification.
6. Add regeneration/stem-cell reserve trade-off specification.
7. Add calibration and validation report templates.
8. Run full repository clean-install tests and hosted CI; record actual evidence.
9. Carry open biological and data validation items forward.

## Stop conditions

Stop before paid datasets, paid model inference, clinical recommendations, human/animal dosing, live health-system integration, production deployment, or new spending. Synthetic simulations must not be presented as medical evidence or proof of extreme human longevity.

## Definition of done

- [x] Competing-risk arithmetic prototype committed.
- [x] Unit tests authored and run in an isolated Node test harness (7/7 pass).
- [x] Probability and cohort-accounting invariants covered.
- [x] Scientific limitations documented.
- [ ] Full repository clean-install test run.
- [ ] Hosted CI run linked and passing.
- [ ] Empirical parameter registry and provenance complete.
- [ ] Cancer incidence model calibrated and externally validated.
- [x] Synthetic cell-state transition toy module and tests authored; biological validation and independent review remain open.
- [ ] Regeneration, immune, organ, brain, and environment modules validated.
