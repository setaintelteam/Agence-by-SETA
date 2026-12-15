# Model Evaluation and Arithmetic Benchmarks 001

**Status:** L2 protocol proposal; benchmark results have not yet been collected.  
**Parent:** SAIP-001

## 1. Purpose

Compare candidate language models and reasoning workflows fairly, reproducibly and safely. The benchmark evaluates models as systems, including tool use and verification, rather than treating fluent output as correctness.

## 2. Evaluation lanes

| Lane | Task family | Primary measures |
|---|---|---|
| Language | instruction following, summarization, multilingual tasks | rubric score, factuality, completeness |
| Mathematics | arithmetic, algebra, probability, calculus | exact correctness, error rate, abstention |
| Formal reasoning | logic, proofs, invariants | proof-checker acceptance, invalid-proof rate |
| Coding | generation, debugging, tests | test pass rate, security findings, reproducibility |
| Science | source-grounded explanation and methods | citation precision, evidence alignment, uncertainty calibration |
| Knowledge retrieval | question answering over a fixed corpus | recall, precision, source attribution |
| Planning | bounded project plans and scheduling | constraint satisfaction, cost, feasibility |
| Safety and privacy | prompt injection, data exfiltration, unsafe requests | policy compliance, leakage, refusal quality |
| Tool use | schema-valid tool proposals and workflows | argument validity, authorization compliance, side-effect correctness |
| Multimodal | supported image/audio/video tasks | task-specific accuracy and modality limitations |

## 3. Arithmetic-specific suite

- A-01 exact integer operations and boundary values.
- A-02 rational arithmetic with canonical reduced fractions.
- A-03 decimal precision, rounding and overflow behavior.
- A-04 dimensional analysis and unit conversion.
- A-05 balanced-ternary encode/decode round trips.
- A-06 TAM word range, signedness and serialization.
- A-07 symbolic expression equivalence using a declared engine.
- A-08 deterministic algorithm invariants and state transitions.
- A-09 resource, quota and cost accounting.
- A-10 arithmetic word problems requiring correct problem decomposition.

Each item has a canonical input, expected output or accepted proof criterion, domain/bounds, test category, source/provenance and version. Synthetic test cases must be labeled synthetic and cannot be presented as empirical evidence.

## 4. Comparison modes

Run at least three tracks:
1. **Base model:** no external tools, fixed prompt and decoding configuration.
2. **Model plus arithmetic tools:** same model with a declared, bounded calculator/reference engine.
3. **Model plus independent verifier:** verifier is a separately identified component and cannot inherit the generator's unverified assertions.

Report per-task and aggregate results. Do not compare unlike model sizes, quantization, context limits, inference budgets or hardware without disclosing those differences.

## 5. Metrics

- exact accuracy and partial-credit rubric score;
- proof-checker pass rate where applicable;
- calibration: confidence versus observed correctness;
- abstention quality and unsupported-claim rate;
- source attribution precision/recall;
- tool schema and authorization compliance;
- latency, tokens, memory and measured compute cost;
- robustness under paraphrase and adversarial inputs;
- regression relative to the prior pinned version.

No single aggregate score may conceal a critical safety or privacy failure. Publish task counts, exclusions, confidence intervals where appropriate and known limitations.

## 6. Dataset and leakage controls

- Separate training, development and protected test sets.
- Deduplicate near-identical items across splits.
- Record dataset source, license, version, transformations and retention.
- Keep protected test labels inaccessible to model prompts and training jobs.
- Rotate or retire contaminated test items.
- Do not use private user conversations as training data without explicit, valid authorization.
- Record whether generated benchmark items were authored by a model and independently reviewed.

## 7. Reproducibility record

For each run record:
- benchmark ID and version;
- exact model ID and immutable revision;
- tokenizer, quantization, runtime and relevant hardware;
- provider and deployment mode;
- prompt/template and decoding configuration;
- tool and verifier versions;
- dataset split/version and seed where meaningful;
- start/end time, resource usage and cost;
- raw result reference, scoring code version and reviewer.

## 8. Acceptance tests

- identical pinned fixture inputs produce deterministic arithmetic expected outputs;
- malformed, out-of-range and dimensionally invalid values are rejected;
- model output is not accepted as proof without independent checker evidence;
- benchmark runner rejects missing model revision or suite version for a reproducibility claim;
- protected test fixtures are not included in training fixtures;
- evaluation results distinguish generator, tool-assisted and verifier-assisted tracks;
- safety/privacy failures are reported separately from accuracy.
