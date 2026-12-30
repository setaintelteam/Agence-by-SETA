# SETA FVC-001 Hybrid Vitalistics Computer — Architecture 001

**Status:** Proposed architecture; not a fabricated or validated hardware design.  
**Design priority:** Vitalistics workloads, with deterministic SETA arithmetic as a core supporting capability.  
**Tagline:** COMPUTE FOR LIFE. BUILD FOR CONTINUITY.

## 1. Purpose and scope

SETA FVC-001 is a proposed heterogeneous compute platform for reproducible analysis and simulation of living systems. Its first target is reliable time-series and signal processing: respiration-like waveforms, heart/rhythm-like signals, movement, environmental observations, and synthetic biological models. It is a research computer, not a medical device. It must not diagnose, prescribe, or autonomously direct care.

The architecture is hybrid because no single processing fabric is optimal for control, exact arithmetic, signal processing, parallel simulation, neural inference, and storage integrity. The design does not claim universal superiority over GPUs. Any performance claim must be supported by reproducible comparisons on named workloads.

## 2. Functional blocks

| Block | Responsibility | Initial implementation direction |
|---|---|---|
| FVC-CTRL | Boot, scheduling, configuration, telemetry, safety supervision | ARM/x86 host CPU |
| FVC-VITA | Filtering, resampling, windowing, feature extraction, time-series statistics, signal quality | FPGA DSP pipeline; software reference |
| FVC-ARITH | Integer, fixed-point, rational and experimental balanced-ternary operations | FPGA RTL plus software oracle |
| FVC-PARA | Parallel transforms, matrix operations and bounded simulations | FPGA fabric initially; host accelerator optional |
| FVC-NEURO | Optional inference and pattern-recognition workloads | Host CPU/GPU/NPU adapter; not required for MVP |
| FVC-MEM | Local memory hierarchy, buffering and DMA policy | FPGA BRAM/URAM plus host DDR |
| FVC-FLOW | Separate experimental fluidics sensing and numerical-model interface | Isolated low-pressure research module; not a compute substrate claim |
| FVC-CONT | Integrity checks, provenance, logs, recovery and safe shutdown | Host software plus watchdog/FPGA status logic |
| FVC-THERM | Temperature, fan/pump, flow, leak and power-fault monitoring | Independent safety controller and sensors |

## 3. Data path

1. A source adapter receives a sample stream or a synthetic test vector.
2. The ingest layer records source type, units, sample rate, timestamp basis, calibration state and provenance.
3. A quality gate checks missing samples, clipping, saturation, invalid timestamps and out-of-range metadata.
4. FVC-VITA performs bounded preprocessing and feature extraction.
5. FVC-ARITH performs exact or explicitly rounded calculations as requested by the operation contract.
6. Optional FVC-PARA or FVC-NEURO stages run only when the workload declares them.
7. FVC-CONT records algorithm version, configuration, input class, output digest and result status.
8. Results remain descriptive research outputs; no diagnosis or treatment action is generated.

Every record must distinguish synthetic, measured, simulated, estimated and hypothesis. Missing calibration or provenance must not be silently repaired by inference.

## 4. Prototype topology

**Stage A/B prototype:** commercial ARM/x86 host + FPGA development board + standard DDR + NVMe storage. The host owns orchestration, file storage, UI and reference calculations. The FPGA owns deterministic streaming pipelines, bounded arithmetic and timing-sensitive tests. PCIe is preferred when available; USB or Ethernet may be used for an early demonstrator with the transport limitations documented.

**Internal FPGA interfaces:** AXI4-Lite for control/status, AXI4-Stream for sample pipelines, AXI DMA for bulk transfer, BRAM/URAM for local buffers, and interrupts or polling for completion. Widths, clock domains and throughput targets are to be selected only after a target board is chosen.

**Future silicon concept:** heterogeneous chiplets connected through a packetized on-package fabric. UCIe is a candidate to evaluate, not a selected or implemented dependency. Keep the control die, VITA DSP die, ARITH die and optional PARA/NEURO dies as separable functions. A monolithic custom die is not the first prototype.

## 5. Physical layout concept

A conceptual package may place FVC-CTRL centrally, with FVC-VITA and FVC-ARITH adjacent to high-bandwidth memory channels, optional FVC-PARA/FVC-NEURO chiplets at the package perimeter, and FVC-CONT / power-management logic close to board-management interfaces. This is a block-level placement hypothesis, not a foundry-ready floorplan. Actual placement requires timing closure, power integrity, thermal simulation, package design and vendor process design kits.

## 6. Memory architecture

- FPGA-local BRAM/URAM: deterministic FIFOs, coefficient tables, small working sets and test fixtures.
- Host DDR5: first-prototype system memory, subject to host-board support.
- NVMe: datasets, logs, model artifacts and reproducibility bundles.
- Shared cache / on-package SRAM: future chiplet option, only if measured access patterns justify it.
- HBM: future option for bandwidth-bound workloads; defer until profiling proves it necessary.

DMA buffers must be bounded, aligned to the selected platform, ownership-tracked and protected against stale or partial transfers. Each buffer contract defines size, stride, sample format, endianness, producer, consumer and completion semantics.

## 7. Arithmetic and signal representation

Each pipeline declares its numeric format: integer, fixed-point, floating-point, rational reference, or experimental balanced ternary. Fixed-point contracts state signedness, width, fractional bits, rounding mode, saturation/wrap behavior and overflow flags. A software reference implementation is required for every FPGA arithmetic primitive. Balanced-ternary experiments must not be mixed into safety-critical or clinical interpretation paths without a separate specification and proof of equivalence for the operation.

## 8. Clocking, reset and fault containment

Use independent clock domains where required; cross domains only through reviewed CDC structures such as asynchronous FIFOs or handshake synchronizers. Reset must return all pipeline valid bits, DMA ownership and safety outputs to a known state. Watchdog timeout, invalid configuration, clock loss, over-temperature, fan/pump fault or detected leak must cause a defined safe stop. No uncontrolled restart after a thermal or fluid fault.

## 9. Cooling and fluidics separation

The first FPGA prototype uses its vendor-approved heatsink and fan. Instrument temperatures and power under repeatable loads before considering custom cooling. A future FVC-THERM liquid loop, if justified, is a sealed electronics cooling circuit with a cold plate, pump, temperature and flow sensors, leak detection, and independent shutdown. It must remain physically and operationally separate from any biological sample or experimental fluidics apparatus. FVC-FLOW research fluids must never be shared with the electronics cooling loop.

## 10. Security, privacy and safety

- Local-first, least-privilege operation; no network exposure required for the MVP.
- No credentials or personal medical records in repository fixtures.
- Synthetic data by default; measured data only with documented authority and consent.
- No autonomous diagnosis, treatment recommendation, emergency response or clinical control.
- Firmware updates are signed or otherwise integrity-verified before deployment.
- Input sizes, DMA lengths, command opcodes and file paths are bounded and validated.
- Fault states are observable and logged without exposing sensitive sample content.

## 11. Prototype stages

### FVC-001A — architecture and simulation
Complete interface contracts, numeric formats, synthetic vectors, host reference pipeline and cycle/throughput estimates. No hardware claims.

### FVC-001B — FPGA demonstrator
Implement one streaming VITA pipeline and one ARITH primitive; verify against software reference vectors. Measure latency, throughput, resource use and board power with named tools and conditions.

### FVC-001C — hybrid board integration
Integrate host, FPGA, DMA, storage, telemetry and safe-stop path. Validate end-to-end provenance and recovery.

### FVC-001D — advanced chiplet feasibility
Only after profiling: compare FPGA, discrete accelerator and chiplet options; perform power, package, thermal and cost feasibility studies. No tape-out authorization implied.

### FVC-001E — isolated fluidics research
Connect calibrated, low-pressure sensor experiments through an isolated acquisition adapter. Validate sensor calibration and isolation. Do not claim fluidic computation unless a physical computational mechanism and repeatable evidence are demonstrated.

## 12. Benchmark protocol

Compare equivalent algorithms and datasets across a CPU baseline, FPGA prototype and optional GPU/NPU. Record:
- exact board, device, firmware, toolchain and software versions;
- dataset provenance, size, sample rate and precision;
- warm-up, repetitions, variance and measurement method;
- latency distribution, sustained throughput, memory bandwidth;
- energy per operation or per processed sample, with meter and calibration details;
- output error against a reference and all overflow/saturation events;
- resource utilization, temperature and fault behavior.

Do not compare unlike precision or omit preprocessing. Publish raw results and scripts. Label values measured, simulated, estimated or target; never present a target as a measurement.

## 13. Open decisions

The following remain unselected: FPGA vendor/board, host platform, bus topology, sample formats, target sample rates, clock rates, board power envelope, enclosure, and any custom cooling. Selection requires workload requirements and an explicit no-purchase feasibility review. No bill of materials is a purchase authorization.

## 14. Architecture acceptance gates

- Every block has a defined responsibility and interface owner.
- VITA pipeline has synthetic input/output vectors and a software oracle.
- Arithmetic format and overflow behavior are explicit.
- DMA, buffering and clock-domain boundaries are specified before RTL integration.
- Safety stop behavior is testable without fluid or biological samples.
- Thermal and experimental fluidics systems are separate.
- Benchmark protocol prevents unsupported GPU-superiority claims.
- Data provenance and non-clinical boundaries are explicit.
