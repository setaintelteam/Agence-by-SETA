# SETA Science Motion — Animation Scene Contract 001

**Project:** SSM-001  
**Version:** 1.0.0-draft  
**Maturity:** L2 schema and interface specification  
**Schema:** `schemas/animation-scene/1.0.0.schema.json`

## 1. Purpose

Define a portable, declarative scene format that can be reviewed, validated and eventually rendered by an Agence animation adapter. Scene files contain data only. They must never contain executable JavaScript, shell commands, expressions evaluated as source code, remote script URLs or embedded credentials.

## 2. Contract boundary

The scene schema validates document structure and field constraints. It does not prove that a scientific claim is true, that a model is numerically valid, that an animation is accessible, or that a rendered video is correct.

The schema supports a first set of generic visual primitives: text, shapes, number lines, vectors and paths. Specialized renderers for cells, organelles, molecules, particle fields, fluid meshes, 3D geometry and camera rigs are future extensions requiring versioned contracts.

## 3. Root document

The root binds:
- animation ID and semantic version;
- one learning objective;
- scientific/visual classification;
- vertical output profile;
- source and provenance references;
- review status;
- ordered scene list.

Initial profile is 9:16 at 1080 × 1920, with an explicitly selected frame rate and duration target. Platform-specific derivatives must not mutate the canonical scene record.

## 4. Scene and visual rules

Each scene has a unique scene ID, duration, purpose, one or more visual objects, motion tracks and captions. Visual IDs must be unique within a scene. Motion tracks target a visual ID in the same scene. Caption and motion time ranges must remain within scene duration.

JSON Schema cannot enforce all cross-field rules (for example, uniqueness of visual IDs within each scene, valid motion target references, or total runtime equal to the profile target). A dedicated semantic validator must enforce these rules before rendering.

## 5. Supported motion

Motion is declarative and limited to an allow-listed property and easing vocabulary. No arbitrary callback, expression, code, external URL or script execution is permitted. Renderer implementations must clamp or reject out-of-range coordinates and values.

## 6. Scientific traceability

Every scientific or mathematical claim used in narration, captions, labels or scene behavior must map to a claim ID and a source or model record. For synthetic examples, the source can be an Agence implementation or a committed test vector; mark it as implementation evidence, not external scientific authority.

The source list may be empty only for a pure synthetic arithmetic demonstration whose provenance references point to the relevant implementation and specification. For biology, medicine, chemistry, physics or empirical claims, populated source records are required before approval for render.

## 7. Validation stages

1. JSON parse and Draft 2020-12 schema validation.
2. Semantic validation: unique IDs, valid references, scene timing, profile/runtime consistency and supported primitive/property combinations.
3. Provenance validation: every nontrivial factual claim maps to a source or model.
4. Mathematical validation: calculations and units checked by the appropriate Agence arithmetic/reference adapter.
5. Domain review: qualified subject-matter review for biological, physical or chemical mechanisms.
6. Accessibility review: caption timing, legibility, contrast, reduced-motion considerations and audio clarity.
7. Render review: visual fidelity, frame timing, safe areas and output integrity.
8. Human release approval.

A schema pass is only stage 1.

## 8. Relationship to existing Agence contracts

- Task request: existing SETA Task Envelope 1.0.0.
- Bounded task graph: existing Task Graph 1.0.0.
- Arithmetic worksheets: existing Arithmetic Worksheet 1.0.0.
- Replay evidence: existing Computation Run 1.0.0 and `src/books/computation-replay.mjs`, for supported worksheet computations.
- Claim/evidence status: existing Proof Record 1.0.0, used as a claim/evidence record, not as a substitute for domain review.
- Vitalistics evidence: retain the E0–E6 ladder in `books/vitalistics/VITALISTICS-001.md`.

The current computation replay implementation replays arithmetic worksheets. It is not a fluid dynamics solver, cellular simulator or video renderer.

## 9. Example

See `examples/science-motion/animation-scene-balanced-ternary-001.json`. It is a draft scene description, not a rendered video. It demonstrates the exact identity (+0- = 9 - 1 = 8) in balanced ternary.

## 10. Acceptance criteria

- Schema compiles under the repository's AJV Draft 2020-12 configuration.
- Valid example parses and passes schema validation.
- Invalid profile, unsupported visual kind, malformed motion and unknown fields are rejected.
- Semantic validator rejects duplicate IDs, dangling motion targets and timing overflow.
- No scene field is executed as code.
- Source and model references remain traceable through render output metadata.
- The renderer cannot mark an item scientifically approved based only on schema validity.
