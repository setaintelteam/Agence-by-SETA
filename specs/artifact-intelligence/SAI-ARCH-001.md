# SAI-ARCH-001 — Artifact Reading and Reconstruction Architecture

**Version:** 0.1.0-draft  
**Maturity:** L2 architecture  
**Owner:** SETA / Agence by SETA

## 1. Mission

Convert artifact photographs into traceable observations and testable interpretations. Support both scientific material examination and inscription analysis without confusing natural pattern, damage, photographic artifacts or human marks with writing.

## 2. Processing pipeline

1. **Intake:** assign case ID; preserve original bytes; record source, date supplied, declared location/context, photographer/source rights and known handling history. Unknown fields remain unknown.
2. **Image quality:** assess resolution, blur, glare, perspective, compression, occlusion, color cast and whether the image is a photograph of a display.
3. **Regions:** identify object boundaries and regions of interest; retain coordinates in original-image space.
4. **Material observations:** describe apparent substrate, texture, fractures, growth, corrosion, deposits, burning and weathering. Material identification remains tentative unless independently supported.
5. **Mark observations:** measure lines, grooves, ridges, pits, repeated units, intersections, orientation, spacing, depth cues and continuity. Do not assign letters at this stage.
6. **Formation hypotheses:** compare natural growth/structure, fracture, thermal damage, erosion, tool marks, deliberate decoration, writing, modern alteration, shadows and image artifacts.
7. **Inscription gate:** only compare scripts if a coherent set of marks has been isolated and the natural/process alternatives have been assessed. Preserve the non-writing hypotheses.
8. **Comparative analysis:** search dated, geographically and materially relevant corpora where provenance exists. Compare sign inventory, order, direction, spacing, grammar and known variants; report corpus coverage and limits.
9. **Reconstruction:** produce separate outputs for (a) faithful enhancement, (b) geometry/3-D estimate, and (c) hypothetical restoration. Never merge these layers.
10. **Review:** independent reviewer checks observations, alternative explanations, cited references, uncertainty and reproducibility.
11. **Archive:** package source image, transforms, masks, measurements, model/version, parameters, outputs, reviewer notes and digests.

## 3. Evidence classes

- **O — Observation:** directly visible or measured feature, with image coordinates.
- **E — Enhancement:** deterministic change such as crop, contrast adjustment, denoising or perspective correction. Original remains available.
- **I — Inference:** reasoned interpretation supported by observations.
- **H — Hypothesis:** candidate explanation that could be tested.
- **C — Comparative match:** similarity to an external corpus or known form; not proof of identity.
- **R — Reconstruction:** generated or interpolated depiction, explicitly labeled by method.
- **V — Verification:** independent evidence such as microscopy, material analysis, provenance, excavation record or expert review.

## 4. Hypothesis evaluation

For each candidate hypothesis H_i, record:
- supporting observations;
- contradictory observations;
- missing observations;
- alternative explanations;
- likelihood assumptions and their source;
- confidence calibration method;
- tests that could falsify or discriminate it.

If numerical scoring is used, publish the features, weights, calibration dataset and error rates. Do not present an arbitrary weighted score as a probability. Bayesian updating is permitted only when priors and likelihood assumptions are declared and defensible.

## 5. Arithmetic representation

Represent an artifact case as a typed record:

A = (M, G, T, F, C, P, U)

where:
- M = material observations;
- G = geometric measurements;
- T = texture descriptors;
- F = formation/process hypotheses;
- C = candidate sign or pattern comparisons;
- P = provenance;
- U = uncertainty and unresolved questions.

Use interval measurements where image scale or perspective is uncertain. Never report physical dimensions without a scale reference or a stated estimation method.

## 6. TRINE / TRIKA compatibility

A three-valued evidence status may be used:
- + : supported by current evidence;
- 0 : unresolved / insufficient evidence;
- − : contradicted by current evidence.

These are epistemic labels, not literal truth values of the artifact and not a substitute for calibrated probabilities. TRINE balanced-ternary may encode counters, identifiers or arithmetic values when a tested implementation exists. TRIKA types may enforce separation between observation, hypothesis and verified claims. Every conversion must have conventional reference test vectors.

## 7. Reconstruction modes

- **R0 Original:** bit-preserved source.
- **R1 Presentation:** crop, rotate, perspective correction, exposure/contrast; no content synthesis.
- **R2 Analytical:** segmentation, edge maps, depth cues and measurement overlays.
- **R3 Comparative:** side-by-side known examples; no claim the artifact is identical.
- **R4 Conservative restoration:** interpolation limited to small, documented gaps, with a mask showing generated pixels.
- **R5 Hypothetical reconstruction:** plausible completion based on stated assumptions; visually and textually watermarked as hypothetical.

Every output carries a transform log and a pixel provenance mask: original, transformed, interpolated or generated.

## 8. Safeguards

- No destructive cleaning, scraping, burning, chemical treatment or sampling instructions as an automated default.
- Do not infer age, culture, language, ownership or authenticity solely from visual resemblance.
- Do not silently erase modern marks or conservation repairs.
- Respect cultural heritage, collection ownership, privacy and repatriation restrictions.
- Untrusted model outputs cannot modify source evidence or certify a conclusion.
- Keep all external actions read-only until separately authorized.

## 9. Validation plan

Initial tests should include:
1. natural wood grain and knots;
2. fungal and root growth;
3. thermal cracks and charcoal;
4. mineral veins and deposits;
5. tool-marked but non-linguistic surfaces;
6. known inscriptions with documented provenance;
7. undeciphered inscriptions;
8. photographs of screens, glare, blur and perspective distortion;
9. synthetic marks with known ground truth;
10. adversarial examples where natural textures resemble known glyphs.

Measure detection precision/recall, false inscription rate, segmentation quality, calibration, reconstruction error and reviewer agreement. Dataset splits must prevent near-duplicate leakage.

## 10. Acceptance gates

- Original image is immutable and digest-verified.
- Each observation has a source region and evidence class.
- Natural/process hypotheses are considered before script recognition.
- The system can abstain.
- All transformations are reproducible.
- Generated pixels are distinguishable from source pixels.
- Candidate readings include alternatives and uncertainty.
- Independent review is required before any claim of verified reading.
- A clean test run and dataset provenance are recorded before raising maturity beyond L2.

## 11. Explicit non-claims

This architecture does not itself read unknown languages, authenticate artifacts, identify species, date wood, prove human authorship, reconstruct missing details with certainty, or establish archaeological context. Those require suitable data, validated methods and often physical examination by qualified specialists.
