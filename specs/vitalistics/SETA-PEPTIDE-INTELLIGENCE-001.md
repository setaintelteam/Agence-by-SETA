# SETA Peptide Intelligence 001

- Status: research specification / draft
- Version: 0.1.0
- Workstream: Human Vitalistics / computational oncology
- Execution boundary: offline or read-only computational research

## 1. Mission

Create a reproducible intelligence layer for studying published peptide and protein data, sequence properties, structural evidence, target biology, and research uncertainty. The long-term aspiration is to contribute to better cancer treatments. No computational output is a diagnosis, treatment recommendation, validated therapeutic candidate, or proof of cure.

## 2. Core capabilities

1. Sequence intake from public, properly licensed reference sequences and user-supplied research fixtures; preserve accession, organism, isoform, version, and retrieval date.
2. Sequence validation: alphabet, length, ambiguity symbols, termini, modifications, and provenance. Reject malformed records rather than silently repairing them.
3. Descriptive analysis: calculate transparent physicochemical descriptors and report assumptions, units, and limitations.
4. Structure evidence: distinguish experimentally determined structures from predictions; retain method, version, confidence, unresolved regions, and source identifiers.
5. Interaction evidence: represent reported peptide-protein interactions with assay context, controls, source, and evidence grade. Docking scores are hypotheses, not binding measurements.
6. Cancer context: connect targets to tumor type, biological role, expression, normal-tissue context, pathways, and resistance mechanisms.
7. Candidate comparison: compare documented reference entities and benchmark fixtures. Do not automatically promote generated sequences into therapeutic candidates.
8. Provenance: hash inputs and outputs; pin software/model versions; preserve parameters, random seeds, environment, and logs.

## 3. Data contracts

Future versioned schemas must define:
- SequenceRecord: record ID, sequence, alphabet, length, source accession, organism, isoform, modifications, source license, retrieval time, content hash.
- StructureRecord: structure ID, sequence reference, method, source database, model version, confidence summary, unresolved regions, structure hash.
- TargetRecord: target ID, gene/protein identifier, organism, cancer context, normal-tissue context, pathway references, evidence references.
- InteractionClaim: claim ID, peptide reference, target reference, assay type/context, controls, measured endpoint, source, evidence grade, replication status.
- ModelRun: run ID, input hashes, code commit, model/version, parameters, seed, environment, output hash, warnings, limitations.
- ReviewDecision: reviewer role, decision, rationale, timestamp, conflicts of interest.

All external records retain original accession and version.

## 4. Evidence hierarchy

Keep direct experimental measurements, independent replication, curated annotation, computational prediction, mechanistic hypothesis, and unresolved/conflicting evidence separate. Never convert a predicted structure, docking score, language-model output, or model consensus into experimental evidence. A confidence score is not a probability of clinical success unless calibrated and validated for that exact endpoint and population.

## 5. Model governance

Pin model and dataset versions. Record data provenance and licenses. Prevent train/test leakage with sequence-family and target-aware splits where appropriate. Report calibration, sensitivity to assumptions, missingness, and out-of-domain behavior. Include negative controls and baselines. Require independent review before describing a result as biologically meaningful.

## 6. Safety and use restrictions

This system is for research education and computational hypothesis evaluation. It must not output patient-specific treatment instructions, dosing, administration advice, or claims that a sequence cures cancer. It must not direct unsupervised synthesis, biological testing, or administration. Experimental proposals require qualified oversight, biosafety review, applicable ethics approval, and independent protocol review. Clinical use requires the applicable regulatory pathway and qualified clinical investigators.

## 7. Acceptance criteria

- Invalid sequence records are rejected with deterministic error codes.
- Valid records round-trip without loss of provenance.
- Every prediction links to input hashes, model version, and limitations.
- Experimental observations and predictions remain distinct in storage and UI.
- Pinned deterministic fixtures reproduce the same result.
- Benchmark reports include baselines, uncertainty, and leakage checks.
- No output is labeled as a cure, treatment, or clinical recommendation.

## 8. Implementation stages

A. Documentation and schema design.
B. Offline sequence validator and descriptive-property calculator.
C. Reference-data adapters with explicit licensing and read-only access.
D. Benchmark harness and model cards.
E. Structural/interaction evidence adapters.
F. Cancer-context evidence graph.
G. Independent scientific review.
