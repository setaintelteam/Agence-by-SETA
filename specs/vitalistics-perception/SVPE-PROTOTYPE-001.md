# SVPE-PROTOTYPE-001 — Offline Grayscale Analysis Baseline

**Version:** 0.1.0 | **Maturity:** L3 prototype candidate, pending execution in CI

## Purpose

Provide a dependency-free Node.js baseline for deterministic grayscale image-space measurements. This is the first executable component of the Visual Thinking Laboratory, not a complete vision system.

## Input contract

The grayscale JSON interface remains available for synthetic fixtures. A first photograph-file path is now available through the separate PNG intake adapter; see [SVPE-IMAGE-INTAKE-001](SVPE-IMAGE-INTAKE-001.md). It accepts a bounded subset of PNG and emits the same grayscale feature report with source SHA-256 provenance. JPEG and HEIC are not yet supported.



A JSON object with integer width and height (each at least 3), and a row-major array of exactly width × height integer grayscale values in [0,255]. This deliberately narrow contract permits offline tests without adding dependencies. It does not decode ordinary JPEG or PNG photographs.

## Implemented features

- Input validation and reproducibility metadata.
- Up to four image pyramid levels using documented 2×2 average downsampling.
- 16-bin grayscale intensity histogram and intensity summary statistics.
- Sobel gradient magnitude, thresholded edge density and 8-bin orientation histogram.
- Row and column contrast projections, candidate peak positions and spacing variation.
- Preliminary low-resolution, low-contrast and high-edge-density quality flags.
- Explicit INDETERMINATE interpretation and NOT_CALIBRATED confidence.
- CLI JSON output and Node built-in test coverage.

## Scientific and engineering limits

All measurements are in image pixels or dimensionless ratios. There is no physical scale calibration, color processing, JPEG/PNG decoder, focus/glare estimation, perspective correction, material classifier, trained neural network, script recognition, OCR, 3-D reconstruction or human-brain simulation. Projection peaks are not glyph detections. Repeated bands can occur in natural and manufactured surfaces.

The engine intentionally refuses to infer inscription, meaning, material or authorship. It reports features for later independent analysis.

## Run

`node src/vitalistics/perception/analyze-grayscale-image.mjs path/to/grayscale-image.json`

`node --test tests/vitalistics-perception.test.mjs`

## Next implementation gates

1. Add a tested JPEG/PNG decode adapter without changing original-image provenance.
2. Add region annotations and coordinate transforms.
3. Add robust line/groove detection and multi-view consistency.
4. Add natural-pattern and known-inscription benchmark sets with rights and provenance.
5. Measure false-positive inscription rates, calibration and abstention coverage.
6. Add independently reviewed material and script candidate models only after benchmark evidence.
