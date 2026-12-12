# SVPE-IMAGE-INTAKE-001 — Original Image Intake

**Version:** 0.1.0-draft | **Maturity:** L3 prototype

## Supported input

The offline adapter currently decodes non-interlaced, 8-bit PNG images in grayscale, RGB, grayscale-alpha and RGBA color types. It uses Node built-in zlib and crypto; no third-party dependency or network service is required.

JPEG, palette-indexed PNG, 16-bit PNG, interlaced PNG, color profiles, EXIF orientation, camera RAW and HEIC are not supported by this adapter. Unsupported input must fail explicitly, not silently misread.

## Provenance

The adapter hashes the original input bytes with SHA-256, records byte length, PNG format, bit depth, color type and decoder version, and produces a derived grayscale pixel array. It does not alter the source file. Keep original file immutable in the case store; generated grayscale and enhanced images are derived artifacts with parent hash and transform metadata.

## Color conversion

RGB is converted to grayscale with sRGB-like luminance weights 0.2126 R + 0.7152 G + 0.0722 B. Alpha is composited against white. The adapter does not currently parse ICC profiles or gamma metadata; values are therefore a simple engineering approximation, not calibrated radiometry.

## Safety and bounds

A 100-megapixel dimension limit and decompressed-output bounds protect the offline parser from unreasonable input. CRC is checked for every chunk. PNG filters None, Sub, Up, Average and Paeth are decoded.

## Run

`node src/vitalistics/perception/analyze-artifact-file.mjs artifact.png`

## Next gates

Add independently tested JPEG decoding or a documented system decoder; EXIF orientation; color-profile handling; perceptual quality metrics for blur/glare; coordinate-preserving crop/rotation; source immutability and case manifest; and multi-view capture. Do not claim general photograph support until format-specific tests pass.
