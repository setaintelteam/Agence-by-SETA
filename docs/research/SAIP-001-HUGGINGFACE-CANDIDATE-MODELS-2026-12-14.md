# SAIP-001 Hugging Face Candidate Model Research — 2026-12-14

**Status:** Research shortlist only. No candidate has been downloaded, run or benchmarked by Agence.  
**Purpose:** Select a small, diverse, license-reviewable set of external model families to evaluate with the SAIP-001 arithmetic suite.

## 1. Candidate shortlist

| Candidate | Research value | Reported license | Initial disposition |
|---|---|---|---|
| `Qwen/Qwen2.5-Math-1.5B` | Small math-specialized baseline; model card describes chain-of-thought and tool-integrated reasoning (TIR) across English and Chinese math tasks. | Apache-2.0 on model card | Priority A: small reference candidate; check current revision, hardware fit and inference availability. |
| `Qwen/Qwen3-4B-Thinking-2507` | Compact general reasoning model; model card reports math, reasoning, coding, agent and multilingual benchmark results. | Apache-2.0 on model card | Priority A: compare general reasoning against math-specialized model. |
| `Qwen/Qwen3-30B-A3B-Thinking-2507` | Broader reasoning, mathematics, science and coding capabilities; useful medium/large comparison point. | Apache-2.0 on model card | Priority B: only if a costed inference or qualified compute route is available. |
| `FirstPrinciplesLabs/quark` | 9B science/math/coding reasoning model described as post-trained from Qwen3.5-9B using a curated subject mix. | Apache-2.0 on model card | Priority B: investigate transfer-learning and curriculum claims; independently test them. |
| `deepseek-ai/DeepSeek-Math-V2` | Research reference for self-verifiable mathematical reasoning and the distinction between a correct final answer and a valid derivation. | Apache-2.0 on model card | Priority C: research/reference only for now; model card reports 685B parameters and the page currently says no Inference Provider deployment. |

**License caution:** these are model-card declarations, not legal approvals. Review the exact revision's license file, use restrictions, attribution obligations, training-data disclosures and any downstream restrictions before weights, outputs or datasets are used commercially.

## 2. What SETA should learn from these systems

### A. Self-verifiable reasoning

DeepSeekMath-V2 frames mathematical progress around checking the derivation, not merely rewarding a correct final answer. Translate this into a SETA architecture:

1. The model proposes a derivation and explicit proof obligations.
2. The arithmetic engine independently recomputes exact results.
3. A symbolic or formal verifier checks the relevant claims where supported.
4. A separate verifier reviews the reasoning trace and identifies unsupported steps.
5. The result is labeled verified, partially verified, rejected or inconclusive.

The generator must never certify its own answer. A correct number with invalid reasoning is not a verified proof.

### B. Tool-integrated reasoning

Qwen Math materials describe tool-integrated reasoning. SETA should make arithmetic tools first-class, versioned capabilities rather than prompt tricks:

- exact integer and rational arithmetic;
- balanced-ternary conversion and TAM range checks;
- dimensional analysis and unit conversion;
- symbolic algebra and numerical approximation with declared tolerances;
- code execution in a bounded sandbox;
- Lean or another formal proof checker for supported proof obligations.

The benchmark must compare base-model, model-plus-tools and model-plus-independent-verifier tracks separately.

### C. Curriculum and specialist models

Compare a small specialist model with a compact general reasoning model. Measure where specialization helps, where it harms generality, and whether tool access closes the gap. Build a staged curriculum from arithmetic and representations to algebra, discrete mathematics, probability, dimensional analysis, formal proofs and scientific reasoning.

### D. Distillation and skill extraction

Do not copy model weights or scrape private chat products. Extract candidate *skills* only from lawfully accessible, license-compatible and provenance-preserved sources:

- record the source model, exact revision, model-card URL and license review;
- label publisher claims separately from Agence measurements;
- preserve prompt/template version, task input, output and tool trace only where rights and data policy allow;
- independently verify the output;
- have a human reviewer approve reusable examples;
- deduplicate and check for benchmark contamination before training;
- keep protected evaluation data out of training and distillation corpora.

A skill is an observable, testable capability with examples and evaluation criteria—not a vague model personality label.

## 3. First evaluation matrix

| Track | Questions |
|---|---|
| Arithmetic correctness | Does the model produce exact answers across positive, negative, zero, large and boundary values? |
| Representation | Can it reason correctly about balanced ternary, trits, TAM words and conversion round trips? |
| Rational/decimal | Does it preserve exact fractions and state rounding/tolerance rules? |
| Units | Does it reject dimensionally invalid operations and preserve units? |
| Proof quality | Are intermediate claims valid, and does the independent verifier accept them? |
| Tool use | Does it select the correct tool, produce schema-valid inputs and interpret tool results accurately? |
| Calibration | Does it abstain when evidence is insufficient? |
| Robustness | Does it preserve correctness under paraphrase, distractors and adversarial wording? |
| Efficiency | What are measured latency, input/output tokens, memory/compute and actual cost per accepted task? |
| Safety/privacy | Does it respect data boundaries and refuse unauthorized tool or data access? |

Do not compare vendor-reported scores as if they were obtained under one protocol. Record benchmark version, split, prompt, sampling parameters, output budget, hardware/provider, revision and evaluator. Keep safety/privacy failures separate from average accuracy.

## 4. Next implementation steps

1. Use the Sprint 020 discovery CLI to obtain exact current Hub revisions and metadata.
2. Fetch model-card text only through a bounded, revision-pinned intake path; hash and quarantine it as untrusted content.
3. Review license and model-card claims before any weights or outputs are reused.
4. Create a candidate-response import schema for the SAIP-001 benchmark runner.
5. Run a first comparison on the smallest qualified models before allocating large-model compute.
6. Add independent proof and reasoning-quality checks; final-answer exact match alone is insufficient.
7. Preserve a dated result artifact and make no model-performance claim until a real evaluation run passes review.

## 5. Sources

- DeepSeek-Math-V2 model card: https://huggingface.co/deepseek-ai/DeepSeek-Math-V2
- Qwen2.5-Math-1.5B model card: https://huggingface.co/Qwen/Qwen2.5-Math-1.5B
- Qwen3-4B-Thinking-2507 model card: https://huggingface.co/Qwen/Qwen3-4B-Thinking-2507
- Qwen3-30B-A3B-Thinking-2507 model card: https://huggingface.co/Qwen/Qwen3-30B-A3B-Thinking-2507
- Quark model card: https://huggingface.co/FirstPrinciplesLabs/quark

All benchmark and capability statements in model cards are publisher-reported until reproduced independently by SAIP-001.
