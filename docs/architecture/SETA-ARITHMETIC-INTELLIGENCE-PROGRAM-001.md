# SETA Arithmetic Intelligence Program 001 (SAIP-001)

**Status:** L2 architecture proposal; no new model training, provider integration, production routing, or physical vGPU execution is claimed.  
**Owner:** Agence by SETA  
**Initial cost posture:** $0 new spending; metadata-only discovery and offline evaluation design.

## 1. Mission

Build a provider-neutral family of language models and deterministic reasoning services that can learn from permitted public and licensed sources, use external models as research/evaluation participants, represent suitable computations through TRINE/TRIKA interfaces, and produce evidence-linked results.

SAIP-001 extends existing repository foundations rather than replacing them:
- Hugging Face model catalog contract and metadata-only fixture;
- provider adapter contract and free/on-device integration architecture;
- skills registry contract and model/skill catalog validator;
- arithmetic verification, exact rational reference work, computation replay and proof-record contracts;
- Agence Book-OS, task envelopes, authorization and threat model.

## 2. Architectural principles

1. **Model-neutrality:** core workflows depend on versioned adapter contracts, not provider SDK objects.
2. **Evidence before confidence:** generated output is a proposal; evidence and verification determine its status.
3. **Arithmetic where appropriate:** exact arithmetic, units, symbolic expressions, invariants, optimization and proof obligations use deterministic tools. Arithmetic does not replace empirical evidence, semantic interpretation or domain expertise.
4. **Open-world learning:** the skills and knowledge registry can grow; it never claims to contain all human knowledge.
5. **Permissioned acquisition:** model weights, datasets, code and generated training examples are used only when their licenses and provider terms permit the intended use.
6. **Reproducibility:** pin model revision, tokenizer/runtime where applicable, prompt/template, dataset version, benchmark version, evaluator and hardware/runtime metadata.
7. **Privacy by default:** classify data before routing; no silent local-to-hosted or hosted-to-local fallback.
8. **Safe-by-default:** metadata discovery and isolated tests precede execution; model output cannot grant itself tools or permissions.
9. **Honest maturity:** use repository L0–L6 maturity definitions and attach evidence to every advancement.
10. **Cost transparency:** distinguish free metadata, free consumer interfaces, metered APIs, local inference costs and dedicated endpoints.

## 3. System context

```text
User / Mission / Book / Task
          |
Task Envelope + Identity + Data Classification
          |
Policy and Capability Evaluation
          |
SAIP Orchestrator (Agence)
    |          |            |
Model       Skill &      Mission / Resource
Catalog     Knowledge    Policy
    |          |            |
Provider adapters       ATLAS scheduler
    |                       |
Candidate LLMs          qualified compute only
    |
Normalized candidate outputs
    |
TRINE arithmetic / typed computation
TRIKA policy / isolation / ownership
    |
Independent verifier + evidence review
    |
Result, uncertainty, provenance and audit record
```

The diagram is a logical design, not a claim that all components exist or are connected.

## 4. Model intelligence lifecycle

1. Discover model metadata from Hugging Face or another approved source.
2. Store canonical model ID, immutable revision, source URL, task, modality, license evidence, declared runtime requirements and observation time.
3. Quarantine incomplete, ambiguous, unlicensed or unreviewed entries.
4. Evaluate candidate models on a versioned benchmark with fixed task inputs and explicit scoring rules.
5. Review data handling, provider terms, output restrictions, safety behavior and total cost.
6. Approve only a narrow deployment mode: metadata-only, human-reviewed, hosted API, dedicated endpoint or local runtime.
7. Route only when task, data class, user consent, policy and provider capabilities all match.
8. Re-evaluate on model revision, adapter change, policy change or observed regression.

Consumer chat subscriptions are human-operated research surfaces, not API credentials. Do not scrape or automate consumer sessions as unofficial APIs. A public model listing does not imply free inference, permission to redistribute weights, or permission to train on outputs.

## 5. Arithmetic-centered reasoning

Use deterministic computation for:
- integer, rational and decimal arithmetic;
- dimensional analysis and unit conversion;
- bounded symbolic manipulation;
- algorithmic invariants and consistency checks;
- resource accounting, quotas and optimization;
- deterministic state transitions and canonical encodings;
- machine-checkable proof obligations where a trusted proof assistant is configured.

For every operation, record domain, bounds, rounding, overflow, preconditions, reference implementation, test vectors and implementation version. Cross-check TRINE balanced-ternary values against a conventional reference representation.

Do not claim that arithmetic alone proves a natural-language, historical, legal, medical or scientific proposition. Those require appropriate sources, domain-specific methods, uncertainty and qualified review. Cryptography must use established, reviewed algorithms rather than novel arithmetic encodings.

## 6. Model family: proposed roles, not separate trained weights

- SETA-CORE: general conversation and task decomposition.
- SETA-MATH: mathematical and numerical reasoning.
- SETA-SCIENCE: scientific literature and methods support.
- SETA-CODE: programming and software engineering.
- SETA-LEARN: tutoring and competency development.
- SETA-RESEARCH: source discovery and synthesis.
- SETA-VERIFIER: independent checking and abstention.
- SETA-PLANNER: planning and resource optimization.
- SETA-MEMORY: permissioned retrieval and provenance.
- SETA-MULTIMODAL: image, audio and other supported modalities.

Initially these are routing roles over evaluated existing models and deterministic tools. Do not imply ten separately trained SETA models exist.

## 7. Skill and knowledge registry

Use the existing Skills Registry Contract as the package trust boundary. Organize skills with an extensible taxonomy: mathematics; computing; engineering; physical sciences; life sciences; health sciences; AI; economics; law; agriculture; education; languages; history; Earth sciences; architecture; manufacturing; energy; logistics; arts; social sciences; communication; emergency preparedness; practical trades; and additional community-defined domains.

Each skill should have prerequisites, learning objectives, task scope, inputs/outputs, source and license, requested capabilities, sandbox profile, tests, proficiency evidence, version and lifecycle state. Taxonomy membership is not proof of competence. Skills remain quarantined until reviewed and tested.

## 8. Progressive capability access

Implement capability tiers as transparent resource and workflow policies, not artificial ignorance:
- Public: essential information, basic learning, safety-critical guidance, public sources and bounded use.
- Learning: structured curricula, practice and competency assessments.
- Research: longer source reviews, benchmark runs and additional model comparisons.
- Mission: reviewed project workspaces and resource grants tied to feasibility, public benefit, evidence, contribution and available capacity.
- Institutional: organization controls, private knowledge bases, audit and contracted capacity.

Free-tier limits may include rate, context, concurrency, storage and compute quotas. Explain limits and reset windows. Provide accessible paths to learn, contribute, request review or use a paid plan. Do not hide safety-critical information, mislead users about capabilities, sell safety bypasses, or make mission scoring override legal, privacy or safety policy. Mission scoring must be explainable, appealable and checked for bias.

## 9. Governance and security

Threats include malicious model cards, poisoned datasets, prompt injection, training-data contamination, benchmark leakage, license incompatibility, unsafe generated skills, secret exfiltration, provider retention, cross-tenant leakage, resource exhaustion, model supply-chain compromise and false confidence from correlated model agreement.

Controls:
- immutable revisions, source and license records;
- quarantine, scanning, provenance and dependency pinning;
- separate training, validation and protected test sets;
- independent evaluation and reviewer sign-off;
- least-privilege adapters and sandboxed skills;
- data classification, consent, retention and deletion rules;
- output validation, quotas, timeouts and audit redaction;
- rollback, suspension and incident response;
- no use of private user data for training without explicit valid authorization.

## 10. Non-goals and claims boundary

SAIP-001 does not claim artificial general intelligence, universal knowledge, guaranteed correctness, autonomous self-improvement, consciousness, proof of arbitrary claims, unrestricted access to paid models, or physical GPU capacity from a simulation.

## 11. Initial acceptance gates

- [ ] Model catalog contract reviewed for license, revision and data-handling completeness.
- [ ] Benchmark protocol defines task families, metrics, protected splits and reproducibility metadata.
- [ ] Arithmetic benchmark includes exact reference outputs and explicit non-arithmetic controls.
- [ ] Skill taxonomy and competency evidence model are versioned and extensible.
- [ ] Mission access policy is transparent, appealable and safety-independent.
- [ ] Threat model covers model/dataset supply chain and benchmark contamination.
- [ ] Provider routing preserves data class, cost class and user consent.
- [ ] At least one offline evaluation fixture validates without network access.
- [ ] Hosted CI passes on the exact reviewed commit before maturity is raised.
