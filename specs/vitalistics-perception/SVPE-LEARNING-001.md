# SVPE-LEARNING-001 — Human-Inspired Visual Learning Protocol

**Version:** 0.1.0-draft | **Maturity:** L2

## 1. Learning objective

Learn to distinguish useful visual structure from nuisance variation and to improve decisions through curated feedback. The goal is reliable observation and calibrated uncertainty, not merely producing more confident interpretations.

## 2. Human learning principles translated into engineering tasks

| Human learning/perception concept | Computational analogue | Evaluation |
|---|---|---|
| Coarse-to-fine visual development and processing | Image pyramids and progressive detail stages | Detection stability across scales |
| Perceptual grouping | Proximity, continuity, closure, orientation and figure-ground features | Grouping agreement on labeled examples |
| Attention | Saliency/task-guided region selection | Information gained per inspection |
| Prior experience and expectation | Versioned retrieval and probabilistic priors | Improvement and bias under context changes |
| Error correction | Reviewer feedback and hard-negative mining | Error reduction on held-out data |
| Associative memory | Provenance-aware case retrieval | Retrieval precision and counterexample coverage |
| Decision thresholds | Signal detection and cost-sensitive classification | False-positive and false-negative rates |
| Active exploration | Requesting additional views or scale evidence | Accuracy gained per added observation |

These are analogies and engineering implementations, not claims that software has human experience.

## 3. Training curriculum

### Level 0 — Image literacy
Learn image coordinates, resolution, color, contrast, blur, perspective, compression and lighting. Detect when the image is a photo of a screen.

### Level 1 — Natural visual structure
Use wood grain, knots, bark, fungal growth, roots, rock veins, cracks, erosion, mineral patterns, shells and other naturally repetitive structures.

### Level 2 — Damage and modification
Use documented examples of charring, fracture, abrasion, corrosion, weathering, tool marks and modern alterations.

### Level 3 — Non-linguistic human marks
Train on scratches, decoration, tally marks, manufacturing marks and random arrangements that are not language.

### Level 4 — Known inscriptions
Use rights-cleared, well-documented inscriptions with reliable transcriptions, language/script metadata, provenance and uncertainty. Include damaged and ambiguous examples.

### Level 5 — Adversarial and unknown examples
Include natural patterns that resemble glyphs, undeciphered inscriptions, unknown marks, mixed materials and misleading context. Correct output may be UNKNOWN.

### Level 6 — Multi-view and 3-D evidence
Train with multiple calibrated views, known scale, lighting changes and ground-truth geometry. Do not infer depth from a single image without declaring assumptions.

## 4. Training data requirements

Every sample requires source/license, provenance, object/context metadata where known, annotator instructions, label definition, uncertainty, split assignment and transformations. Keep object-level and source-level splits so near-duplicate photographs do not leak across train and test. Keep a protected external evaluation set.

Use multiple annotators for ambiguous cases. Store disagreement rather than forcing false consensus. Expert labels must state what evidence supports them.

## 5. Learning loop

1. Ingest a rights-cleared sample.
2. Run baseline model and store predictions.
3. Compare predictions with independently assigned labels.
4. Classify error: perception, segmentation, material, grouping, script retrieval, context bias or calibration.
5. Add a curated example or revise the model.
6. Train only on the training split.
7. Evaluate on validation and protected test splits.
8. Run regression, adversarial and calibration checks.
9. Record model/data hashes, parameters, metrics and reviewer.
10. Release only if acceptance criteria pass; otherwise retain prior version.

Do not allow an LLM-generated interpretation to become a ground-truth label without independent evidence.

## 6. Benchmark metrics

- object/region detection: precision, recall, IoU;
- line/groove detection: precision, recall, localization error;
- grouping: agreement and segmentation metrics;
- inscription gate: false-positive inscription rate on natural and non-linguistic hard negatives;
- known-script retrieval: top-k retrieval and expert-confirmed match rate;
- calibration: reliability diagrams, Brier score or expected calibration error with caveats;
- abstention: coverage-risk curve and accuracy at selected coverage;
- reconstruction: pixel provenance, geometric error against ground truth, and human review;
- robustness: performance under lighting, blur, rotation, scale, crop and compression shifts.

Never collapse these into one opaque "intelligence score."

## 7. Human-in-the-loop review

Reviewers see the original image, enhanced views, region masks, model hypotheses and counterevidence separately. They can reject all candidates, mark unobservable, request new evidence or disagree. Reviewers must not be shown a model's favored answer before recording an independent first observation when measuring human-model agreement.

## 8. Human observer comparison

If comparing software with human observers, use a consented, controlled psychophysical protocol, clear instructions, randomized trials, inter-rater agreement and pre-registered metrics. Do not infer neural activity or a person's mental state from a visual answer. Eye tracking or physiological measures require separate consent, equipment and ethics review.

## 9. Acceptance gates

The engine must beat documented baselines on a protected benchmark, report uncertainty and false positives, preserve an abstention route, demonstrate robustness and pass independent review. A gain on training data alone is not progress.
