# SETA FVC-001 — Hybrid Vitalistics Hardware Sprint 002 Execution Log

**Status:** In progress — initial architecture and sprint plan committed as documentation.  
**Evidence class:** authored design documentation; no physical measurements.

## Scope and controls
- Existing branch only: research/human-canine-vitalistics-ark-online-001.
- No main-branch writes, merge, new pull request, spending or Make operations.
- No hardware purchase or custom-silicon authorization.
- No clinical use or autonomous health decisions.

## Work completed in this documentation slice
- Established heterogeneous host + FPGA direction.
- Defined the proposed FVC functional blocks and Vitalistics-first data path.
- Documented a conceptual package/chiplet layout, memory hierarchy, interconnect, clock/reset and fault-containment expectations.
- Separated electronics thermal management from experimental fluidics.
- Defined staged prototype phases and evidence-based benchmark requirements.
- Recorded open platform decisions rather than selecting hardware without workload requirements.

## Validation status
- Repository branch existence was checked before writing.
- Documentation files were authored and committed to the existing branch.
- No RTL, firmware or executable test suite was added in this slice.
- No tests or benchmarks are claimed as run.
- No FPGA board, chip, cooling loop or fluidics apparatus is claimed to exist.

## Remaining work
1. Select candidate FPGA/host platforms through a no-purchase comparison.
2. Specify sample formats and target rates for the first synthetic VITA workload.
3. Define exact AXI register map, stream packet format and DMA descriptor contract.
4. Implement a software reference pipeline and deterministic synthetic vectors.
5. Implement one FPGA VITA primitive and one ARITH primitive only after interface review.
6. Run reproducible tests and record actual device/tool versions and measurements.

## Exit decision
Sprint remains in progress until the interface contract, synthetic vectors, software reference and verification matrix are available and reviewed. Architecture documentation alone is not a completed hardware prototype.
