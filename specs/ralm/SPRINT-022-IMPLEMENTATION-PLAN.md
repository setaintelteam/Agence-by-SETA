# Sprint 022 — XXXXXL SETA Resonance Computing Engine

**Planned effort:** 160 engineering hours. **Execution:** CPU-first, no new spending. **Branch:** `sprint-022-seta-rsu-savgpu-cpu-engine`. **Status:** implementation spike in progress.

## Mission

Move RALM-XT from architecture-only work into bounded, deterministic CPU reference components:
1. RSU graph store — scoped semantic records and typed relationships.
2. SAvGPU interpreter — bounded arithmetic virtual instruction machine executed by the CPU.
3. SRA spectrum engine — bounded discrete Fourier reference transform with explicit units and phase convention.

These are research-grade reference components, not a trained LLM, persistent production memory service, hardware GPU or evidence of superior intelligence.

## Constraints

- No new spending, paid APIs, hosted compute or infrastructure replacement.
- Preserve existing Agence repository structure and SETA systems.
- Reuse RSU schema, SRA phase kernel, TRINE/TRIKA research and bounded task graph where appropriate.
- Virtual slots are logical scheduler capacity only; no physical GPU claims.
- No arbitrary code execution, generated native instructions or unbounded allocations.
- Synthetic fixtures only; no personal data.
- Keep conventional language/token adapters for compatibility. Semantic state is the proposed canonical working representation; this does not eliminate tokenization from all interfaces or pretrained model components.

## Work packages — 160 hours

| Work package | Hours | Deliverable |
|---|---:|---|
| S22-A — Parent sprint CI repair and baseline | 8 | RSU strict-mode correction and CI evidence |
| S22-B — RSU graph store | 28 | Scoped graph, canonical digest, CRUD and relation lookup |
| S22-C — SAvGPU CPU interpreter | 32 | Integer ISA, bounded registers and deterministic execution |
| S22-D — SRA spectrum engine | 28 | Bounded DFT, frequency bins, amplitude and phase |
| S22-E — TRINE/TRIKA bridge design | 14 | Numeric mapping and overflow contract |
| S22-F — Runtime composition | 16 | Typed envelope for graph + arithmetic + resonance |
| S22-G — Security and lifecycle | 12 | Quotas, scope isolation and deletion policy |
| S22-H — Validation and handoff | 22 | Tests, CPU metrics plan, docs and next sprint |
| **Total** | **160** | |

## Milestones

### M1 — Repair parent validation
Correct RSU JSON Schema conditional object types, rerun parent PR checks and document results. Do not merge without review.

### M2 — RSU semantic graph
Canonical JSON serialization and SHA-256 digest; scoped insert/get/list; relation traversal; byte and record quotas; duplicate rejection; same-scope relation endpoints; defensive copies; scoped deletion with incident-edge cleanup. Initial store is in-memory only.

### M3 — SAvGPU CPU interpreter
Allowlisted ISA: CONST, ADD, SUB, MUL, DIV_TRUNC, NEG, HALT. Use BigInt exact integers and decimal-string constants. Bound registers, instruction count and integer bit width. Reject division by zero, malformed instructions, unknown opcodes, missing HALT and post-HALT instructions. No eval, JIT, native code or GPU claim.

### M4 — SRA spectrum analysis
Bounded finite samples and positive sample rate; direct DFT; one-sided amplitude normalization; frequency, resolution, Nyquist, magnitude and phase. O(N²); FFT/windowing are future work. Signal features are not causal explanations.

### M5 — Runtime composition
Define a typed task envelope referencing RSUs, arithmetic programs and signal payloads. Preserve model revision, scope, provenance, budgets and deterministic output. RSUs remain data, never executable instructions. Reuse the existing task engine.

### M6 — TRINE/TRIKA bridge
Specify balanced-ternary conversion, fixed-width behavior, overflow, division and rounding. No silent float conversion. Do not claim a compiler or ALU unless implemented and tested.

## Definition of done

- [x] Parent RSU schema strict-mode defect corrected in parent branch.
- [x] RSU graph store reference implementation added.
- [x] SAvGPU bounded CPU arithmetic interpreter added.
- [x] SRA bounded DFT spectrum reference added.
- [x] Unit tests added for all three components.
- [x] Validation scripts updated.
- [ ] Execute RALM validation and all repository tests on CI.
- [ ] Fix new failures and distinguish unrelated failures.
- [ ] Measure CPU wall time and memory on fixed synthetic workloads.
- [ ] Document TRINE/TRIKA bridge and typed runtime envelope.
- [ ] Publish maturity and limitations.

## Maturity and claims

- RSU graph store: in-memory source implementation; tests pending.
- SAvGPU interpreter: CPU-only scalar integer ISA; tests pending.
- SRA spectrum engine: direct DFT O(N²); tests pending.
- RALM-XT is not a trained model or chatbot yet.
- Trillion-position space is addressability research; no trillion weights or allocations exist.

## Next sprint

Deterministic parameter address derivation, generated-value cache, RSU persistence adapter, bounded task-to-vGPU dispatcher, balanced-ternary ISA extension and controlled evaluation. Address count must never be represented as independently trained capacity.
