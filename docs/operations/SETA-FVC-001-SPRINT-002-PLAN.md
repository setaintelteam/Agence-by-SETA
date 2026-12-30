# SETA FVC-001 — Hybrid Vitalistics Hardware Sprint 002 Plan

**Sprint type:** docs-first architecture and verification definition  
**Status:** Started; implementation and hardware procurement are not authorized  
**Repository target:** existing branch research/human-canine-vitalistics-ark-online-001  
**Constraints:** no main-branch writes, no merge, no new PR, no spending, no Make operations.

## Mission

Turn the FVC-001 concept into a reviewable, test-oriented design package for an FPGA-plus-host hybrid prototype, with Vitalistics signal processing as the primary workload and SETA arithmetic as a core supporting block.

## Work packages

### WP1 — architecture baseline
- Define FVC-CTRL, VITA, ARITH, PARA, NEURO, MEM, FLOW, CONT and THERM responsibilities.
- Document data path, provenance classes and non-clinical boundary.
- Deliverable: docs/architecture/SETA-FVC-001-HYBRID-VITALISTICS-ARCHITECTURE-001.md.

### WP2 — interface and numeric contracts
- Define AXI4-Lite control, AXI4-Stream data and DMA buffer expectations.
- Specify fixed-point width, scaling, rounding, saturation and overflow flags per primitive before implementation.
- Keep balanced-ternary experimental operations separate from validated signal paths.
- Deliverable: interface contract in the next implementation slice; this sprint records required fields and open decisions.

### WP3 — verification and benchmark plan
- Build software-reference-first test strategy.
- Define synthetic test vectors for filtering, resampling, windowing, signal quality and arithmetic.
- Require fault injection for malformed samples, buffer bounds, reset, watchdog and thermal-stop signals.
- Deliverable: acceptance matrix and benchmark protocol.

### WP4 — prototype staging
- FVC-001A architecture/simulation.
- FVC-001B FPGA demonstrator.
- FVC-001C hybrid board integration.
- FVC-001D chiplet feasibility after profiling.
- FVC-001E isolated fluidics research.
- No purchase, tape-out, medical use or deployment authorization.

## Sprint exit criteria

1. Architecture and boundaries documented.
2. Prototype topology and physical block concept documented as proposals.
3. Memory, interconnect, clock/reset, cooling and fluidics isolation described.
4. Verification and benchmark requirements are explicit.
5. Unknowns are recorded rather than guessed.
6. No unsupported claims of fabricated hardware, completed RTL, measured performance or clinical capability.

## Out of scope
- Selecting or purchasing a board.
- Custom silicon, tape-out or foundry engagement.
- Clinical diagnosis or treatment.
- Connecting real patient records or biological samples.
- Public deployment, network ingress or commercial claims.
- Rewriting main, merging PRs, creating a new PR, or operating Make.

## Sprint completion evidence
Record exact files, commit identifiers, test commands actually run, outputs, and remaining gaps in the execution log. Documentation completion must not be described as hardware implementation completion.
