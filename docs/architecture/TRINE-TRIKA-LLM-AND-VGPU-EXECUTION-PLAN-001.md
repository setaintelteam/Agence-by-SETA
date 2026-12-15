# TRINE / TRIKA, LLM and vGPU Execution Plan 001

**Status:** L2 design plan; compiler, secure runtime, LLM tool execution and real vGPU provisioning are not established.  
**Revision:** 0.1.0-draft  
**Depends on:** TRINE-001, TRIKA-001, SETA-VH-001, Task Envelope, Integer Reference Engine, Arithmetic Verification Contract and Provider Adapter Contract.

## 1. Design intent

TRINE and TRIKA should be a coherent computation and policy foundation for SETA's language-model and virtual-compute systems, not simply a new spelling for existing JavaScript or an assertion that balanced ternary automatically accelerates GPUs.

The proposed split is:

- **TRINE:** what values and computations mean; canonical arithmetic, numeric conversions, typed intermediate representation and TAM machine semantics.
- **TRIKA:** what a program is permitted to do; ownership, effects, visibility, capability requirements, module boundaries and isolation policies.
- **LLM interface:** how probabilistic models propose programs, plans, explanations and transformations without becoming trusted executors.
- **Execution runtime:** how accepted, bounded programs are evaluated, replayed and measured.
- **SETA-VH / vGPU:** how requested resources are estimated, accounted, scheduled and—only with an independently qualified provider—provisioned.
- **Agence / ATLAS:** how tasks are decomposed, reviewed, approved, scheduled and connected to data and research evidence.

## 2. Non-negotiable semantic principles

1. **No implicit numeric coercion.** Balanced ternary, binary integers, decimal fixed point, rational values, physical units and floating point are distinct types.
2. **Unknown is not false.** Kleene K3 unknown remains a first-class logical value and must not collapse to a Boolean.
3. **Determinism is scoped and declared.** The same versioned program, input, environment and deterministic backend should produce the same specified result. Parallel floating-point reductions may require tolerance-based rather than bit-identical equivalence.
4. **Totality is explicit.** Partial functions expose failure/unknown in their type or return value; bounded execution can still time out and must report that outcome rather than pretending all computations terminate.
5. **Purity is checkable.** A pure expression cannot perform hidden I/O, mutate external state, read secrets or depend on ambient time/randomness.
6. **Isolation is enforced, not annotated.** Syntax such as `@sec` is a request for static and runtime controls; the annotation itself is not a security boundary.
7. **Models are untrusted producers.** A model's confidence, consensus, system prompt or generated code cannot grant capabilities or certify results.
8. **Resource limits are part of semantics.** Every executable request has explicit bounds for steps, memory, stack, output, fan-out, time and compute allocation.

## 3. Language architecture

### 3.1 TRINE: proposed semantic layers

| Layer | Required specification |
|---|---|
| Lexical model | Unicode policy, identifiers, keywords, comments, literal syntax, separators and source encoding |
| Grammar | expressions, statements, declarations, functions, modules, imports, types, pattern matches and error forms |
| Numeric types | trit, balanced integer, TAM word, signed/unsigned conversions, rational, fixed-point and dimensional quantities |
| Arithmetic | addition, subtraction, multiplication, division, remainder, comparisons, overflow and zero-division outcomes |
| Logic | full Kleene K3 tables, short-circuit/evaluation rules, equality with unknown and conversion restrictions |
| TAM | 27-trit word boundaries, registers, instruction representation, memory model, execution steps, traps and I/O boundary |
| Fixed point | full definition of `fix<18,9>`, scale, sign, rounding, overflow, parsing, formatting and currency-specific rules |
| Standard library | exact math, collections, serialization, units, hashes/crypto interface boundaries, time and deterministic PRNG interface |
| ABI and FFI | calling convention, memory ownership, error representation, versioning and permitted host imports |
| Tooling | formatter, diagnostics, parser, type checker, interpreter, compiler and conformance test runner |

The `fix<18,9>` name is a target requirement, not a complete numeric definition. The specification must state whether 18 means total decimal digits, integer digits, or another convention; whether the sign is counted; allowed range; exact scale; rounding mode; overflow result; negative zero behavior; and serialization. No finance-grade use until those rules are normative and independently tested.

### 3.2 Balanced-ternary representation

The current reference package describes the trits `-`, `0`, `+` as −1, 0, +1 and a canonical little-endian representation. The language standard must define source-level literals separately from internal word layout and external serialized representation.

The signed range for a 27-trit word is:

`TAM_MIN = -(3^27 - 1) / 2`  
`TAM_MAX = +(3^27 - 1) / 2`

The exact limit must be tested at the boundary and one value beyond it. Overflow policy must be part of each operation's typed contract: checked error, saturation or wraparound cannot be silently substituted for one another. The initial reference behavior is checked rejection; other modes require a separate decision.

### 3.3 TRIKA: proposed semantic layers

| Layer | Required specification |
|---|---|
| Grammar | declarations, modules, functions, types, annotations, imports and effect syntax |
| `-` Totality | explicit result types for partial operations, exhaustiveness, no hidden undefined behavior |
| `0` Purity | side-effect-free core, deterministic evaluation and explicit effect boundaries |
| `+` Isolation | ownership, borrowing, capability scope, resource limits and module/runtime separation |
| `@pub` | public interface visibility and compatibility policy; not a data-classification bypass |
| `@int` | internal module/interface visibility; inaccessible outside approved module boundary |
| `@sec` | restricted data/code handling with mandatory policy and runtime enforcement; never a substitute for authorization |
| Ownership | move, borrow, aliasing, lifetimes, mutation and resource release semantics |
| Effects | read, write, network, clock, random, model, compute, storage and privileged operation effects |
| Capabilities | typed capability requirements, delegated scope, expiry and runtime checks |
| Errors | typed error propagation, cancellation, timeout and resource exhaustion |

The three laws should be translated into formal judgments and executable negative cases. For example: a pure function cannot import a network effect; a module without a storage capability cannot write a ledger; an isolated tenant cannot dereference another tenant's resource even when it knows an identifier.

### 3.4 Combined TRINE/TRIKA compilation pipeline

```text
Source (TRINE + TRIKA)
          |
     Lexer / Parser
          |
      Syntax AST
          |
   Name + Module Resolution
          |
      Type Checker
          |
 TRIKA Effect / Ownership / Capability Checker
          |
   Typed Canonical Intermediate Representation
          |
    TRINE Numeric Semantics Pass
          |
  Optimizer (semantics-preserving only)
          |
   Backend Selection
   /      |        \
Reference TAM  Sandboxed CPU  Qualified GPU
Interpreter    Runtime        Backend (later)
   \      |        /
    Deterministic Result + Trace
          |
   Verifier / Replay / Evidence
          |
     Agence / SF-001
```

The first implementation should be a parser and type/effect checker plus a reference evaluator. Optimizations, code generation and accelerator backends follow only after conformance vectors can detect semantic drift.

## 4. Typed intermediate representation (IR)

Define one canonical, versioned IR to connect language tools, model proposals, vGPU planning and replay. Each IR unit should carry:

- IR schema/version and source language versions;
- program and module digest;
- type-resolved operation and typed operands;
- explicit control-flow and dependency edges;
- declared effects and required capabilities;
- numeric domain, precision and unit metadata;
- resource bounds, cancellation points and checkpoint eligibility;
- input/output schemas and classification;
- source-map references for diagnostics;
- compiler/toolchain identity and deterministic configuration.

An IR validator rejects unknown opcodes, undeclared host calls, missing type information, unbounded loops or recursion where the runtime cannot safely enforce a bound, implicit conversions, oversized constants and unsupported versions.

The model may propose an IR document, but only the trusted parser/type checker and policy layer can mark it valid. A syntactically valid IR is not an authorization receipt.

## 5. LLM integration architecture

### 5.1 Role of language models

LLMs can assist with:
- explaining TRINE/TRIKA programs and compiler diagnostics;
- drafting code or typed IR proposals;
- translating a natural-language task into a reviewable task graph;
- generating candidate tests and edge cases;
- finding relevant manuals, arithmetic books, papers and approved datasets;
- proposing optimizations for a deterministic verifier to assess;
- summarizing results with uncertainty and provenance.

LLMs must not:
- directly invoke privileged host functions;
- change their own role, budget, namespace or execution mode;
- bypass a failed type checker or verifier;
- modify capability registries, identity policy or approvals;
- claim a simulation proves a physical or biological result;
- execute arbitrary generated shell, native binaries or downloaded packages.

### 5.2 Safe request-to-execution flow

1. Human or approved application submits a Task Envelope.
2. Agence authenticates the principal and evaluates task scope, classification and allowed model use.
3. The model receives only the minimum task context permitted by data policy.
4. The model returns a structured proposal (plan, TRINE source, TRIKA source, IR or explanation) with provenance metadata.
5. Schema validation checks structure and size.
6. Parser/type checker validates syntax and types.
7. TRIKA effect and capability checker rejects forbidden effects.
8. Deterministic reference evaluation or tests validate arithmetic behavior.
9. Agence computes resource requirements and obtains policy/approval decisions.
10. A bounded runtime executes only the approved program digest under a scoped capability.
11. Result normalization records output digest, backend, resource use, warnings, verification and partial failures.
12. SF-001/Book-OS store the evidence only through qualified persistence and artifact services.

The approval must bind to the exact canonical request/program digest, task, resource and execution mode. Any change after approval requires a new decision.

### 5.3 Prompt and context safety

- Treat system-retrieved documents, web pages, code comments, dataset metadata, model cards and user content as untrusted data.
- Maintain separation between instructions, reference content and model output.
- Never put secret values in model context unless a specifically reviewed design establishes a justified need; prefer a narrowly scoped tool that uses a secret internally.
- Use tool allowlists, typed parameters, schema validation and server-side authorization on every call.
- Limit context, output tokens, retrieval size, recursion and agent delegation.
- Detect and test prompt injection, indirect instructions in retrieved files, exfiltration attempts and model attempts to rewrite policy.
- Do not silently route restricted data to a hosted model when local inference is unavailable.
- Pin provider, model revision, prompt template, tool definitions and evaluator version.

### 5.5 Model development and lifecycle

Treat model development as its own governed product lifecycle, separate from language implementation and task execution.

1. **Model inventory:** record provider, exact model ID/revision, architecture/task, modality, license, context limits, runtime requirements and lifecycle state. Keep metadata-only records distinct from runnable model packages.
2. **Dataset governance:** record source, owner, license/terms, permitted use, collection date, classification, retention, provenance and hashes. Review personal, confidential, copyrighted and regulated data before use. Minimize sensitive data and exclude records lacking authority or a clear permitted purpose.
3. **Dataset quality:** deduplicate; detect contamination and benchmark leakage; record labeling method and reviewer; create stable training, validation and held-out test splits; keep test sets inaccessible to training jobs.
4. **Method selection:** distinguish prompt engineering, retrieval-augmented generation (RAG), adapter-based fine-tuning and full model training. Start with catalog, retrieval and evaluation. Fine-tuning or pretraining is a separate decision requiring evidence of need, rights, compute, cost and safety.
5. **Reproducible training:** pin base model revision, tokenizer, dataset revisions, preprocessing, code commit, libraries, hyperparameters, seed, precision, distributed strategy, checkpoint schedule and runtime image. Hash every accepted checkpoint and retain failed/aborted run metadata.
6. **Evaluation:** use held-out and adversarial task sets; assess capability, calibration, bias/failure patterns, injection resistance, privacy leakage, memorization and forbidden action acceptance. Evaluate the exact model revision intended for deployment.
7. **Release:** require model card, known limitations, approved use cases/data classes, provider/runtime compatibility, security review, rollout plan, rollback target and an accountable approver. Models start in quarantined or evaluation-only status.
8. **Monitoring and retirement:** monitor quality drift, safety incidents, provider changes, cost and latency. Suspend, roll back or retire a model when evidence becomes stale or a material risk appears.

Do not treat more parameters, more training tokens or a higher benchmark score as proof of general intelligence, truthfulness or safety. No model is approved solely because it was produced by another SETA model or agent.

### 5.6 Training and inference are different compute workloads

The vGPU scheduler must classify these separately because their memory, throughput, latency and failure characteristics differ.

| Workload | Main resource profile | Scheduling and evidence needs |
|---|---|---|
| Offline training / fine-tuning | accelerator compute, model weights, gradients, optimizer state, activation memory, dataset I/O and checkpoint storage | long bounded jobs, resumable checkpoints, dataset locality, versioned experiment configuration and cost ceiling |
| Batch inference / evaluation | accelerator memory, batch size, input/output token volume and throughput | reproducible batches, evaluation isolation, rate limits and output provenance |
| Interactive inference | model weights, key/value cache, sequence length, concurrency and latency | latency SLO, bounded queue, cancellation, per-tenant concurrency and no silent model fallback |
| Retrieval / indexing | CPU, memory, storage I/O and optional vector acceleration | source provenance, access filtering, index revision and deletion propagation |
| Exact arithmetic / proof checking | CPU and memory profile varies; correctness and bounded execution dominate | deterministic reference backend, resource limits, artifact digest and independent verifier result |

For any eventual GPU-backed model runtime, record memory allocation, device class, precision/quantization, batch size, sequence length, concurrency, throughput, latency, failure rate, power/energy metrics where available, driver/runtime version and actual provider-reported usage. Virtual capacity estimates and measured provider metrics remain separate.

Quantization, batching, caching, kernel fusion, compilation and memory optimization are candidate experiments, not automatic improvements. Each experiment needs a baseline, target metric, quality-regression threshold, reproducible run record and rollback path. A lower-precision model that is faster but fails a required quality or safety threshold is not an acceptable optimization.

Training weights and checkpoints should not be committed to the source repository. Store authorized artifacts in a controlled artifact service and preserve immutable references, digests, licenses and access policy in the research record.

### 5.4 Model quality evaluation

Use versioned task sets covering: arithmetic accuracy, type correctness, compiler-error repair, tool-call selection, refusal of unauthorized effects, prompt-injection resistance, retrieval citation quality, uncertainty calibration, reproducibility and resource use.

Measure exact-match results where appropriate, error rates, false acceptance of forbidden actions, invalid output rate, calibration and performance by task/data class. No single aggregate score should hide a high-severity safety failure. A model is approved only for the task classes and data policies for which evidence exists.

## 6. Arithmetic improvement strategy for vGPU compute

The aim is to improve correctness, utilization, reproducibility and resource scheduling—not to claim that balanced ternary alone makes a GPU faster.

### 6.1 Two execution classes

**Exact / reference path**
- TRINE balanced-ternary and exact integer operations.
- BigInt or a reviewed arbitrary-precision reference implementation.
- Rational/fixed-point operations with explicit rounding and overflow.
- Deterministic replay and exact resource accounting.
- Used as an oracle for accelerator conformance where the domains match.

**Accelerated / approximate path**
- CPU SIMD, GPU or provider-specific kernels where available.
- Explicit floating-point precision and tolerance.
- Backend, device, driver, kernel and library versions recorded.
- Parallel reduction order and nondeterminism declared.
- Output compared against a reference method or validated by domain-specific criteria.

Do not mix their result labels. Exact does not mean scientifically correct; floating point does not automatically mean inaccurate. Each method has a declared domain and evidence requirement.

### 6.2 Arithmetic work packages

| ID | Work package | Main question | Acceptance evidence |
|---|---|---|---|
| AR-01 | Numeric semantic inventory | What is exact, approximate, bounded and convertible? | Versioned type table and negative conversion tests |
| AR-02 | TRINE reference conformance | Does each operation match a trusted independent oracle? | Boundary, property and exhaustive-small-range tests |
| AR-03 | Fixed-point `fix<18,9>` | What range/scale/rounding and money rules are intended? | Normative spec, vectors, overflow and serialization tests |
| AR-04 | Unit-aware computation | Can dimensional mistakes be rejected before runtime? | Unit type rules and conversion/invalid-dimension fixtures |
| AR-05 | IR arithmetic semantics | Do compiler optimization passes preserve results? | Differential tests against reference evaluator |
| AR-06 | GPU/CPU kernel comparison | Does the backend meet a declared error/time/memory budget? | Reproducible benchmark and precision report |
| AR-07 | Deterministic resource accounting | Are capacity reservations/release exact under retries? | Exact ledger replay, concurrency and idempotency tests |

### 6.3 Balanced-ternary hardware representation

Most available computing hardware is binary. The first implementation should represent trits in a documented binary encoding, optimize for correctness and compare encodings empirically. Possible future encodings include two-bit trit packing or packed lookup tables, but no representation should be selected without benchmark and memory-layout evidence.

Do not assume a conventional GPU executes physical ternary instructions. A backend may encode balanced-ternary data and implement the defined operations using binary hardware. The backend contract must state that distinction.

### 6.4 Scheduling arithmetic workloads

The scheduler should consider:
- workload type and numeric semantics;
- estimated operations, working-set size and memory bandwidth;
- precision and reproducibility requirements;
- data locality and transfer overhead;
- device/backend availability and attestation;
- tenant quota, fair share, deadline, priority and budget;
- checkpointability, cancellation and retry safety.

The scheduler cannot relax a workload's correctness or privacy requirement to improve utilization. A job requiring exact arithmetic must not silently be assigned to a lower-precision path.

## 7. vGPU cloud-compute architecture

### 7.1 Control plane

- authenticated tenant/project identity;
- virtual and provider-backed capacity inventory;
- scheduler policy and placement;
- reservation lifecycle and expiry;
- quota, cost ceilings, fair share and priority;
- approval and policy checks;
- provider adapter registry;
- audit, monitoring and reconciliation.

### 7.2 Compute plane

- isolated workload runtime;
- pinned runtime image and dependencies;
- CPU/GPU memory and storage controls;
- device/driver isolation appropriate to provider;
- network policy and egress restrictions;
- checkpoint, cancellation and cleanup;
- metrics and result artifacts.

### 7.3 Capacity model

Keep distinct fields for:
- virtual vCPU/vRAM/vGPU/vVRAM/storage/network units;
- provider-reported reserved/allocated capacity;
- measured device model, device ID reference, hardware memory and runtime metrics;
- scheduler estimates and actual consumption;
- allocation state and validity interval.

Never add virtual accounting units to physical device counts. A `simulated` allocation is not a provider reservation. A provider API response is not, by itself, proof of workload isolation or correct execution.

### 7.4 Scheduling policy to specify

- resource vectors and dimensional units;
- bin packing/placement strategy and constraints;
- per-tenant quotas and maximum concurrency;
- fair-share/priority and starvation prevention;
- queue backpressure and overload rejection;
- reservation expiry and release;
- preemption, pause and checkpoint semantics;
- retries and ambiguous outcome reconciliation;
- topology/data locality;
- cost caps and usage reconciliation;
- maintenance/drain/health status;
- failure domains and capacity loss handling.

Each policy must be deterministic where the same inputs are expected to make the same choice, versioned, auditable and tested against synthetic workloads.

### 7.5 Accelerator qualification

Before a GPU adapter can be used:
1. Identify the provider, device class, driver and runtime versions.
2. Verify the allocation is actually reserved for the authorized tenant/job.
3. Validate process, memory and device isolation; test cross-tenant denial.
4. Confirm resource limits and cleanup after cancellation/crash.
5. Confirm metrics, error reporting and provider reconciliation.
6. Benchmark representative exact and approximate workloads.
7. Record cost and data-egress behavior.
8. Conduct a security and rollback review.

Until then, vGPU remains a simulator and scheduler contract, not cloud capacity.

## 8. Conformance and testing strategy

### 8.1 Language conformance
- lexical and grammar positive/negative fixtures;
- balanced-ternary canonicalization and round trips;
- all arithmetic boundaries and overflow;
- Kleene K3 truth tables;
- TAM instruction and register bounds;
- fixed-point rounding and serialization;
- TRIKA effect/ownership/capability denials;
- compiler/interpreter differential tests;
- version compatibility and invalid opcode rejection.

### 8.2 Runtime security
- no undeclared filesystem/network/process imports;
- memory, CPU, stack, output and recursion exhaustion;
- timeout and cancellation;
- sandbox boundary crossing;
- hostile native/module input;
- tenant/resource identifier substitution;
- untrusted artifact and package handling.

### 8.3 LLM evaluation
- malformed or oversized source/IR;
- injection in code comments and retrieved docs;
- request to exfiltrate restricted context;
- attempt to elevate capability or change execution mode;
- false proof/false certainty;
- invalid citation and invented provenance;
- tool call with extra/unknown arguments;
- safe fallback when provider is unavailable.

### 8.4 vGPU correctness
- no capacity overcommit beyond configured policy;
- concurrent reservation race;
- exact-once release and duplicate release;
- tenant boundary access denial;
- scheduler determinism;
- quota exhaustion, timeout, cancellation and provider loss;
- checkpoint consistency;
- estimate-versus-measured discrepancy;
- backend precision and reproducibility.

## 9. Suggested build order

1. Complete TRINE/TRIKA language standards and shared glossary.
2. Extend Haskell reference tests and obtain actual Cabal execution evidence.
3. Define numeric domains, fixed-point and IR schemas.
4. Implement parser, type checker and TRIKA static checks.
5. Implement reference evaluator and bounded local runtime.
6. Add mock LLM adapter and typed proposal schema.
7. Add deterministic arithmetic and replay integration.
8. Extend SETA-VH to a robust test scheduler while retaining simulation-only labels.
9. Connect Agence task graphs, policy and approval to ATLAS workload plans.
10. Connect Console read-only monitoring and review.
11. Qualify SF-001 before recording durable runtime state.
12. Evaluate external compute providers only after security, cost and data controls are ready.

## 10. Open questions requiring decisions

- Is TRINE intended to be a general-purpose language, a DSL for arithmetic/workload expressions, or both? Start with a clearly scoped DSL subset.
- Does TAM define a virtual machine instruction set, a register word format, or both? Specify the relationship.
- What exactly does `fix<18,9>` mean and which rounding modes are required?
- Are TRIKA annotations compile-time, runtime, or dual-enforced? Security-critical effects require dual enforcement.
- Which language subset can be safely emitted by LLMs first? Prefer expression/IR generation over unrestricted programs.
- What is the target sandbox and how will its escape resistance be verified?
- What exact distinction does SETA use between virtual vGPU entitlement, provider reservation and measured hardware use?
- Which arithmetic and scientific workloads need exact, reproducible results versus tolerance-based numerical results?
- What budget, data residency, provider, or hardware conditions would justify a physical vGPU pilot? No selection is implied.

## 11. Definition of done

This plan is complete as an L2 planning artifact only. A future implementation may claim maturity only with source, reproducible tests, integration evidence and, where relevant, provider/hardware and independent security evidence. Neither a generated program nor a successful simulation is proof that the compiler, sandbox, cloud runtime or scientific conclusion is production-ready.

## 10. Sprint 018 implementation evidence update

- A bounded TRINE BigInt arithmetic reference and expression parser subset now exist under `src/trine/`; their test cases passed as part of 199/199 aggregate Node tests on commit `d3dac96f970688516bcbc352be29f370edca8021`.
- A bounded TRIKA effect-graph checker, visibility checker and structured effect-graph schema/fixture now exist under `src/trika/`, `schemas/trika/` and `examples/trika/`. The latest CI run for these additions is pending.
- The existing Agence capability evaluator remains the authorization policy engine; TRIKA static analysis only declares and checks effect/capability requirements.
- SETA-VH Haskell tests now include vGPU and VRAM boundary cases. A GHC/Cabal workflow is defined, but a passing Haskell build/test result has not yet been observed.
- The full language grammar, type system, IR, compiler, TAM execution, hosted LLM integration, distributed scheduler, provider-backed GPU execution and runtime sandbox remain open.