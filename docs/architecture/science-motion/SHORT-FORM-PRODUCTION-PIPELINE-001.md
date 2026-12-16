# SETA Science Motion — Short-Form Production Pipeline 001

**Project:** SSM-001  
**Version:** 0.1.0-draft  
**Maturity:** L2 workflow specification

## 1. Purpose

Specify a repeatable, reviewable pipeline for turning research and mathematical models into vertical short-form educational videos.

## 2. Pipeline stages

1. **Intake:** assign topic ID, audience, learning objective, duration target and content category.
2. **Research:** collect reliable sources; record exact claims, source details, dates and limitations.
3. **Model selection:** decide whether the video is a structural illustration, process animation, quantitative model, stochastic model or analogy.
4. **Arithmetic/science verification:** check equations, units, conversions, assumptions and test vectors.
5. **Script:** write a concise narration with a hook, explanation, visual payoff and closing takeaway.
6. **Storyboard:** divide the script into timed scenes and identify what the viewer should understand in each scene.
7. **Scene specification:** describe objects, labels, camera, motion, timing, transitions, captions and asset provenance.
8. **Asset preparation:** verify licenses and record generated or sourced asset origins.
9. **Rendering:** produce a draft master and retain settings, software versions and output digest.
10. **Review:** scientific, mathematical, editorial, accessibility and rights review.
11. **Approval:** record named human approval before public release.
12. **Distribution preparation:** prepare channel-specific title, description, captions, thumbnail/frame and metadata.
13. **Publishing:** separate, explicitly authorized operation. No automatic posting is implied.
14. **Analytics and correction:** record performance metrics and corrections without allowing engagement metrics to override factual accuracy.

## 3. Default master profile

- Aspect ratio: 9:16.
- Target resolution: 1080 × 1920.
- Frame rate: select and record per project; do not interpolate scientific data without labeling.
- Duration: select according to the learning objective; initial formats may target 10–20, 20–40, 30–60 or 60–180 seconds.
- Captions: required for narration.
- Labels: large enough for phone viewing; avoid dense equations that cannot be read.
- Safe areas: keep critical text and objects away from platform interface overlays.
- Audio: use original, public-domain or properly licensed narration/music/effects.

These are production defaults, not guarantees of acceptance or performance by any platform.

## 4. Script structure

A suggested educational short:
- **Opening (0–3 s):** a question or visual discovery.
- **Orientation:** identify the object or problem.
- **Explanation:** show one central relationship.
- **Demonstration:** reveal the mathematical or scientific mechanism.
- **Takeaway:** state what is established and what remains simplified.
- **Source cue:** show concise source attribution or provide complete references in the description.

Timing is flexible and must serve comprehension rather than an arbitrary formula.

## 5. Review gates

- Research reviewer: source reliability and claim accuracy.
- Mathematics reviewer: equations, units, numeric values and transformations.
- Domain reviewer: biological/physical interpretation where relevant.
- Editorial reviewer: clarity, pacing and appropriate qualifications.
- Accessibility reviewer: captions, contrast, legibility, flashing/motion and audio.
- Rights reviewer: asset, font, music and source permissions.
- Release approver: explicit human authorization.

A single person may perform multiple review roles on a small prototype, but the record must identify which checks were completed.

## 6. Analytics

Track views, average watch time, completion rate, replay/retention, shares, saves, comments and corrections where the platform provides them. Record platform, measurement date, sample context and metric definition. Do not treat engagement as evidence of scientific accuracy.

## 7. Automation boundaries

The first version is a documentation and human-supervised workflow. Research agents, script generators, render workers and platform adapters may be proposed later as separate components with typed inputs, bounded resource use, audit logs and authorization gates. No account credentials, secrets or personal data belong in source files.

## 8. Acceptance criteria

A production package is ready for review only when the research record, model record (if applicable), script, storyboard, scene description, asset list, render settings and review checklist are present. A video is publish-ready only after all required reviews and human approval are recorded.
