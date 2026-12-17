# SF-SCENE-001 — Reconstructable Scene Manifest Specification

**Version:** 0.1.0  
**Status:** Draft for owner review  
**Maturity:** L2 — logical contract specification; no scene runtime or renderer  
**Depends on:** SF-DATA-001, SF-WE-001, SF-STATE-001, SF-EVENT-001, SF-FIELD-001, SF-DYNAMIC-001, SF-INT-001

## 1. Purpose

Define a versioned Scene Manifest that describes a reconstructable visual, spatial, temporal and optionally sonic presentation of SEPTILLION FLUIDIC records.

A Scene is a composition and presentation context. It references canonical Worlds, Entities, States, Events and Fields, plus Creative Assets and presentation instructions. It is not the authoritative source of scientific truth and does not replace the records it depicts.

The contract supports cartoons, short-form videos, educational visualizations, interactive simulations, cinematic sequences, scientific explainers and trackpad/touch-explorable environments.

## 2. Design principles

1. **Reconstructability:** every scene declares its dependencies, versions, timing and presentation settings.
2. **Canonical separation:** scientific/model records remain authoritative for their domain; scene overrides are presentation-only.
3. **Originality:** character designs, compositions, music and visual identities must be original or properly licensed.
4. **Deterministic intent:** distinguish deterministic scene construction from stochastic or model-generated elements.
5. **Scale honesty:** camera zoom and visual transitions do not establish scientific continuity between scales.
6. **Accessibility:** include captions, text alternatives, audio descriptions and reduced-motion options where applicable.
7. **Platform neutrality:** a manifest should not require one renderer or device.
8. **Bounded resources:** declare frame size, duration, asset limits and quality profiles.
9. **Provenance:** pin every important source record and creative asset revision.
10. **Safe publishing:** record rights, audience classification, review and release state.

## 3. Identity and envelope

Provisional record ID: `sf:scene:<stable-id>`  
Provisional schema ID: `urn:seta:schemas:septillion-fluidic:scene-manifest:1.0.0`  
Provisional path: `schemas/septillion-fluidic/scene-manifest/1.0.0.schema.json`

The shared envelope from SF-DATA-001 applies. `record_type` is fixed to `scene`. Scene identity is stable across revisions; a changed shot sequence, timing, asset revision or presentation configuration creates a new revision.

## 4. Scene types

Initial controlled vocabulary:
- `animation`
- `scientific_visualization`
- `educational_explainer`
- `interactive_experience`
- `cinematic_sequence`
- `documentary_reconstruction`
- `gameplay_sequence`
- `audio_visual_experience`
- `mixed_media`

Type describes presentation intent, not evidence quality or factual status.

## 5. Required conceptual sections

| Section | Requirement | Purpose |
|---|---|---|
| Shared envelope | Required | Identity, revision, status and provenance |
| `scene_kind` | Required | Controlled presentation type |
| `world_refs` | Required | One or more pinned World references |
| `timeline` | Required | Duration, timebase and sequence structure |
| `sequence` | Required | Ordered shots, beats, or interactive states |
| `entity_bindings` | Conditional | Canonical Entities mapped to scene actors/representations |
| `state_bindings` | Conditional | Canonical state or sampled state sequences |
| `event_bindings` | Conditional | Events represented in scene timeline |
| `field_bindings` | Conditional | Fields used for scientific or visual effects |
| `asset_refs` | Conditional | Versioned visual/audio/media assets |
| `presentation_profile` | Required | Camera, lighting, rendering and visual policy |
| `audio_profile` | Optional | Music, dialogue, ambience, mix and captions |
| `interaction_profile` | Optional | Input, navigation and user-control semantics |
| `accessibility_profile` | Required | Accessibility capabilities and limitations |
| `rights_review` | Required before release | Ownership, licenses, attribution and clearance |
| `validation_refs` | Required before release | Review, tests and acceptance evidence |

## 6. Timeline and sequencing

A timeline declares:
- Timebase: rational frame rate, timecode, simulation time, or discrete beat/step.
- Start and end.
- Duration and endpoint convention.
- Time mapping from simulation/physical records to presentation time.
- Synchronization policy for audio, dialogue, motion and effects.
- Pause, loop, seek and branching behavior where supported.

Do not assume a standard frame rate. Rational frame rates should be represented without floating-point ambiguity. If physical or simulation time is compressed, expanded or sampled for storytelling, the mapping and any omitted intervals must be documented.

## 7. Sequence and shot model

Each sequence item may represent:
- Shot/camera setup.
- Continuous take.
- Animation beat.
- Interactive state.
- Transition.
- Educational pause or annotation.
- Audio-only passage.

A shot/beat should declare stable ID, timeline interval, camera reference, visible entity bindings, field/effect bindings, asset references, transition and presentation notes.

Sequence order is explicit. Overlap and concurrency must be represented by intervals rather than implied by list order.

## 8. Canonical bindings

Scene bindings map domain records to visual representations:
- Entity reference and pinned revision.
- Optional State Snapshot or state sequence.
- Optional Event references.
- Optional Field references and sampling/mapping method.
- Representation/rig/actor asset reference.
- Visibility and presentation transform.

A scene may use fictional Entities. Their fictional status must remain explicit. A character's authored pose or expression is not a measurement of a real organism.

## 9. Presentation profile

Presentation profile may include:
- Render dimensions and aspect ratio.
- Color space and output transfer function.
- Camera projection, lens and clipping.
- Lighting and environment settings.
- Material and shader references.
- Particle and fluid visualization settings.
- Compositing and visual-effect graph.
- Quality and performance tiers.
- Target platforms and fallback behavior.

Visual exaggeration, stylization, motion blur, squash-and-stretch, dramatic lighting and nonphysical effects must be labelled as presentation choices when scientific interpretation could otherwise be confused.

## 10. Audio profile

Audio may include:
- Original score and music cue references.
- Dialogue and voice assets.
- Environmental ambience and sound effects.
- Spatial audio layout and mix.
- Loudness/peak targets appropriate to intended distribution.
- Subtitle/caption and transcript references.
- Synchronization and language variants.

Music and sound assets require provenance and rights metadata. Do not embed copyrighted lyrics or third-party recordings without appropriate permission. Original music direction should be documented as a creative brief, not represented as a generated or cleared recording until the artifact exists and is reviewed.

## 11. Interaction profile

For interactive scenes, define:
- Supported inputs: touch, trackpad, mouse, keyboard, controller, accessibility switch.
- Navigation: orbit, pan, zoom, select, inspect, timeline scrub.
- Interaction bounds and selection semantics.
- Pause/resume and reset behavior.
- User data collected, if any, and purpose.
- Permission requirements and safe defaults.
- Offline and reduced-capability behavior.

A hover lens or spatial zoom is an interface behavior, not a scientific operation. User actions should not mutate canonical scientific records unless a separately authorized workflow explicitly permits it.

## 12. Accessibility and audience

Declare:
- Captions/subtitles.
- Transcript availability.
- Audio description.
- Text alternatives for diagrams and visualizations.
- Reduced motion and flash-safe mode.
- Color-contrast and color-independent encoding.
- Keyboard/trackpad/touch alternatives.
- Intended audience and age suitability.
- Content advisories where relevant.

If a capability is unavailable, state that limitation rather than claiming full accessibility conformance.

## 13. Reproducibility and dependency lock

A reconstructable scene should pin:
- Scene manifest revision.
- Domain record IDs and revisions/digests.
- Asset IDs, revisions and content digests.
- Renderer/engine and version, if used.
- Fonts, color profiles and material libraries.
- Algorithm/model versions and random seeds.
- Timeline mapping and interpolation policies.
- Output settings and target profile.

A scene with missing or mutable dependencies is partially reconstructable. Validation should report missing dependencies rather than silently substituting latest versions.

## 14. Illustrative synthetic scene

```json
{
  "schema_id": "urn:seta:schemas:septillion-fluidic:scene-manifest",
  "schema_version": "1.0.0",
  "record_id": "sf:scene:synthetic-neptune-blue-hour-001",
  "record_type": "scene",
  "revision": 1,
  "status": "draft",
  "scene_kind": "scientific_visualization",
  "world_refs": [
    {
      "record_type": "world",
      "record_id": "sf:world:synthetic-neptune-demo",
      "revision": 1
    }
  ],
  "timeline": {
    "timebase": {"kind": "rational_frame_rate", "numerator": 24, "denominator": 1},
    "duration_frames": 240,
    "endpoint": "half_open"
  },
  "sequence": [
    {
      "sequence_id": "shot-001",
      "kind": "shot",
      "start_frame": 0,
      "end_frame": 120,
      "entity_refs": [
        {"record_type": "entity", "record_id": "sf:entity:synthetic-neptune", "revision": 1}
      ],
      "presentation_notes": ["Stylized blue-hour establishing shot; not a photometric measurement."]
    },
    {
      "sequence_id": "shot-002",
      "kind": "educational_pause",
      "start_frame": 120,
      "end_frame": 240,
      "presentation_notes": ["Display synthetic field visualization with explicit synthetic-data label."]
    }
  ],
  "presentation_profile": {
    "aspect_ratio": "16:9",
    "color_space": "sRGB",
    "style_profile": "septillion-fluidic-blue-hour"
  },
  "accessibility_profile": {
    "captions": true,
    "reduced_motion": true,
    "text_alternative": true
  },
  "rights_review": {"status": "pending"},
  "limitations": ["Synthetic illustrative manifest; no rendered scene or scientific simulation is claimed."]
}
```

This is a conceptual example only. It is not guaranteed to validate against an unimplemented schema.

## 15. Validation matrix

Positive fixtures:
- Minimal educational scene with one World and explicit timeline.
- Multi-shot animation with overlapping audio cues.
- Scientific visualization with pinned State and Field records.
- Interactive scene with explicit input and permission profile.
- Scene with reduced-motion and captions enabled.
- Fully pinned scene dependency lock.

Negative fixtures:
- Missing World reference or timeline.
- Invalid frame-rate denominator or duration.
- Sequence interval outside timeline.
- Unpinned or unresolved asset reference.
- Scene presentation mutates canonical state.
- Physical observation label attached to fictional actor.
- Missing rights review at release gate.
- Unbounded external media or unsupported renderer payload.

Semantic tests:
- Entity binding revision cannot be resolved.
- Field and scene use incompatible timebases without mapping.
- Scene claims reconstruction while dependencies are mutable/missing.
- Audio cue timing conflicts with timeline.
- Color profile mismatch changes scientific color encoding.
- Interactive action lacks authorization or declared data purpose.

## 16. Release gates

- [ ] World, Entity, State, Event and Field references resolve.
- [ ] Timeline and time mappings are explicit.
- [ ] All assets are version-pinned and rights-reviewed.
- [ ] Scientific labels and presentation overrides are separated.
- [ ] Accessibility profile and limitations are recorded.
- [ ] Renderer/platform compatibility is documented.
- [ ] Reconstruction dependencies and digests are available.
- [ ] Content and audience review completed.
- [ ] Tests and validation evidence attached.
- [ ] No renderer or released-media claim is made without artifacts.

## 17. Next dependency

Scene Manifest consumes canonical domain records and references Creative Assets. The next specification, SF-ASSET-001, defines identity, provenance, rights, revisions and lifecycle for visual, audio, text, model, animation and data artifacts.
