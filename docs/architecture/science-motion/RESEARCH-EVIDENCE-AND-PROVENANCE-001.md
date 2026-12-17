# Research Evidence and Provenance Standard 001

**ID:** SSM-EVID-001 | **Version:** 1.0.0-draft | **Maturity:** L2 policy specification

## 1. Objective
Ensure every factual statement shown or spoken in a Science Motion animation can be traced to evidence, a declared calculation, a model assumption, or an explicitly labeled creative metaphor.

## 2. Claim classes
- **OBSERVED:** directly measured or documented observation, with population, instrument, conditions and date where relevant.
- **ESTABLISHED:** supported by authoritative references and broad scientific consensus within a stated scope.
- **MODEL-DERIVED:** output of a named model with version, assumptions, inputs and uncertainty.
- **CALCULATED:** deterministic mathematical result with method, units and precision.
- **HYPOTHESIS:** proposed explanation not yet established.
- **ANALOGY:** teaching metaphor that is not a literal description.
- **UNKNOWN:** evidence is insufficient or conflicting.

Never visually style a hypothesis, analogy or model output so that it appears to be an observation.

## 3. Source hierarchy
Prefer, in order appropriate to the topic:
1. Primary research papers, original datasets and official technical standards.
2. Systematic reviews, meta-analyses and consensus reports.
3. Government, university, scientific-society and recognized institutional references.
4. Established textbooks and technical handbooks.
5. Reputable science journalism for context only, not as the sole basis of a consequential claim.

A source's prestige does not eliminate the need to check relevance, date, methodology and limitations. A single study rarely establishes a universal biological or physical rule.

## 4. Evidence register fields
Each source record should include source_id and canonical URL or DOI; title, authors or issuing organization; publication date and access date; source type and version; relevant page, section, figure, table or dataset range; claim IDs supported or challenged; population/system, experimental conditions and scope; limitations, conflicts of interest and retraction/correction status when known; and a concise paraphrase written by the research curator.

Store short quotations only when necessary and within applicable copyright limits. Prefer paraphrase and precise citation.

## 5. Claim ledger
Every public-facing factual claim receives a stable claim_id. The ledger records exact wording, class, source references, confidence rationale, domain reviewer, review date, and dependent scene/caption/narration IDs. If a claim changes, retain the prior version and record why.

## 6. Confidence and uncertainty
Do not invent numerical confidence scores. Use qualitative confidence labels only when the rationale is documented:
- high: multiple relevant, high-quality sources or a direct reproducible calculation;
- moderate: credible evidence with scope limitations or some unresolved disagreement;
- low: preliminary, indirect, conflicting or incomplete evidence;
- unassessed: not yet reviewed.

Where numerical uncertainty exists, preserve the source's definition, interval, units and statistical meaning. Do not convert confidence intervals, standard errors and standard deviations into interchangeable visual error bars.

## 7. Visual translation rules
- Label illustrative cell interiors, molecules and pathways as schematic unless they are to scale.
- Do not invent exact dimensions, counts or rates to make a scene look precise.
- Distinguish time-lapse, sped-up processes, conceptual transitions and actual measured time.
- Use arrows carefully: an arrow can imply causation, transport or direction; label its meaning.
- Do not imply that correlation proves causation.
- Show missing data and uncertainty honestly; do not interpolate silently.
- A simplified diagram must state what it omits when omission could change interpretation.

## 8. Biological and health-related claims
Biological systems vary by species, tissue, developmental stage, environment and individual. State the relevant context. Avoid turning population-level findings into individual diagnosis or treatment advice. Longevity content must distinguish lifespan, healthspan, biomarkers, animal evidence, cell-culture findings and human clinical outcomes.

## 9. Corrections and source changes
When a source is retracted, corrected or superseded, mark its record and run an impact query across claim IDs, model cards, scenes and published assets. Affected assets are flagged for review; do not silently replace evidence behind a released video.

## 10. Release gate
No factual animation proceeds to release preparation unless all material claims are classified, supported or explicitly labeled, reviewed by a domain reviewer, and linked to the exact scenes in which they appear.
