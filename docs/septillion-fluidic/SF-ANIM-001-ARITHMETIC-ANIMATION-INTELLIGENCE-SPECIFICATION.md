# SF-ANIM-001 — Arithmetic Animation Intelligence Specification

**Version:** 0.1.0  
**Status:** Draft for owner review  
**Maturity:** L2 — logical animation architecture; no animation engine or renderer  
**Depends on:** SF-SCENE-001, SF-ASSET-001, SF-STATE-001, SF-EVENT-001, SF-FIELD-001, SF-DYNAMIC-001, SF-INT-001

## 1. Purpose

Specify an arithmetic-driven animation system in which motion, transformation, timing, expression and visual effects are represented as explicit, reproducible operations.

The system should support original cartoon animation, scientific visualizations, mathematical demonstrations, short-form videos, educational episodes, interactive scenes and procedural world animation.

The central principle is that animation is a time-dependent presentation of defined states and transformations. It may depict canonical simulation data, or it may be authored fiction. These modes must remain distinguishable.

## 2. Core architecture

Proposed pipeline:

`WORLD / ENTITY → STATE + EVENT + FIELD → MOTION PLAN → ANIMATION TIMELINE → SCENE → RENDERED ASSETS → VALIDATION`

The animation intelligence layer coordinates:
- Arithmetic and mathematical expression.
- Motion channels and constraints.
- Character rigs and scene representations.
- Timing and interpolation.
- Camera and composition.
- Effects and visual presentation.
- Sound and dialogue synchronization.
- Reconstruction and validation.

It does not replace domain physics, the Scene Manifest, Creative Asset Registry or Agence orchestration.

## 3. Animation modes

- `scientific_replay`: visualizes pinned state/event/field records.
- `physics_informed`: uses a declared physical model but may include presentation adjustments.
- `procedural`: generates motion from pinned algorithms and parameters.
- `keyframed`: authored control points define the motion.
- `hybrid`: combines simulation, procedural and keyframed inputs.
- `cartoon_stylized`: intentionally stylized movement and deformation.
- `educational_visualization`: prioritizes explanatory clarity and annotation.
- `interactive`: motion responds to user input under declared controls.

Mode is not a quality score or evidence class.

## 4. Arithmetic foundation

Animation values may be scalar, vector, matrix, quaternion, curve, distribution or discrete state. Each channel declares:
- Variable name and semantic type.
- Value representation and dimensions.
- Units and coordinate frame where applicable.
- Timebase and sample domain.
- Source and provenance.
- Interpolation or evaluation method.
- Constraints and valid range.
- Precision and rounding behavior.
- Missing-sample and extrapolation policy.

### 4.1 Time-dependent channels

A channel can be represented as:

`x(t)`, `p(t)=[x(t),y(t),z(t)]`, `q(t)`, or a discrete state sequence.

The expression must define its domain, units, parameters and validity. A value's timebase must map explicitly to the Scene timeline.

### 4.2 Interpolation

Supported conceptual methods:
- Step/hold.
- Linear.
- Cubic Hermite.
- Bezier.
- Spline with declared basis and boundary conditions.
- Quaternion interpolation such as slerp.
- Domain-specific physically derived integration.
- Custom registered method.

Interpolation is not automatically physically correct. Declare continuity properties, overshoot behavior, boundary conditions and extrapolation policy. Do not use cubic interpolation for categorical states.

### 4.3 Balanced ternary and TRINE/TRIKA integration

TRINE and TRIKA may provide arithmetic, logic, symbolic expression and state-transition interfaces. Their language semantics must be versioned and tested independently.

Balanced ternary values `−1, 0, +1` can encode signed control states, directional choices or quantized signals where that mapping is explicitly defined. They do not replace ordinary floating-point or fixed-point representations when continuous physical precision is required.

Kleene three-valued logic may represent true, false and unknown conditions. Unknown must not be coerced to false or zero.

## 5. Motion channels

Proposed channel families:
- Translation and trajectory.
- Rotation and orientation.
- Scale and deformation.
- Velocity and acceleration.
- Joint/rig controls.
- Facial expression and gaze.
- Material and shader parameters.
- Particles and fluid visualization.
- Camera and lens.
- Lighting and environmental effects.
- Audio cues and synchronization markers.

Each channel has a stable ID, target binding, semantic type, source, timebase, units, evaluation method and constraints.

## 6. Motion constraints

Constraint types may include:
- Range and limit.
- Continuity and smoothness.
- Collision/contact.
- Joint limits and rig topology.
- Path following.
- Balance/stability.
- Synchronization.
- Scene boundary.
- Narrative blocking.
- Safety and accessibility.

Physical constraints and artistic constraints must be separately labelled. A cartoon can intentionally violate gravity or deform anatomy; a scientific replay cannot silently do so.

## 7. Character choreography and interaction

A choreography plan may describe:
- Actors and roles.
- Spatial staging.
- Action beats.
- Contact and separation.
- Defensive positioning and escape paths.
- Timing and pause.
- Camera coverage.
- Sound/impact cues.
- Recovery and end-state.

For fictional choreography, keep actions stylized and story-focused. Do not present dramatic animation as real-world fighting instruction or validated biomechanics.

Each action beat should map to timeline intervals and animation channels. Character identity and rig assets are version-pinned.

## 8. Fluidic motion and field coupling

Fluidic animation may visualize a Field Manifest or procedural artistic field:
- Velocity and flow direction.
- Pressure/temperature/density overlays.
- Particles, streamlines and pathlines.
- Vortices, waves and interfaces.
- Phase transitions and mixing.
- Stylized fluid characters and environments.

For scientific visualization, retain source field, units, frame, time, sampling method, interpolation and uncertainty. For stylized effects, mark the field as presentation-only or fictional. A fluid shader is not a fluid solver.

## 9. Arithmetic transformations and Slygorithm interface

A Slygorithm may define a reproducible sequence of operations that converts declared inputs into motion channels or animation events.

Required metadata:
- Algorithm ID/version.
- Input/output types and units.
- Parameter definitions and bounds.
- Seed and determinism declaration.
- Evaluation timebase.
- Resource limits.
- Invariants and expected properties.
- Tests and known failure modes.
- Evidence classification and intended use.

Algorithm synthesis must not execute untrusted generated code by default. Candidate algorithms are evaluated in bounded, test-only contexts with explicit authorization.

## 10. Animation intelligence modules

Proposed modules:
1. Motion Planner — converts action/scene intent into channel plan.
2. Arithmetic Evaluator — evaluates time-dependent expressions.
3. Interpolation Engine — applies declared interpolation.
4. Rig Mapper — maps abstract motion to rig controls.
5. Constraint Evaluator — checks motion limits and contacts.
6. Fluidic Visualizer — presents field data or artistic fluid effects.
7. Character Performance Director — coordinates expression and action beats.
8. Camera Director — plans framing and transitions.
9. Audio Synchronizer — aligns dialogue, music and effects.
10. Reconstruction Validator — checks dependency and timeline completeness.

Modules are logical boundaries, not ten deployed agents or services.

## 11. Determinism and reproducibility

A reproducible animation package pins:
- Source World/Entity/State/Event/Field revisions.
- Motion plan and channel revisions.
- Slygorithm/algorithm versions.
- Parameters and random seeds.
- Rig, model, material and asset revisions.
- Timebase, interpolation and evaluation order.
- Renderer and output settings.
- Audio synchronization and mix version.

If random variation or nondeterministic execution is used, record its source and expected reproducibility level. A rendered video alone may not be sufficient to reconstruct the underlying motion.

## 12. Scientific and creative evidence boundaries

Use the program's evidence classes:
- OBSERVED
- ESTABLISHED
- DERIVED
- HYPOTHESIS
- EXPERIMENTAL
- FICTIONAL
- UNRESOLVED

A scientific replay should link to canonical data and validation evidence. A fictional or stylized sequence should be labelled as such. A visually plausible animation is not evidence that the depicted mechanism exists.

Scientific overlays should show units, source, uncertainty and known limitations. Artistic color mapping should not masquerade as measured color or calibrated magnitude.

## 13. Illustrative arithmetic motion example

```json
{
  "animation_id": "sf:animation:synthetic-orbit-001",
  "mode": "physics_informed",
  "timebase": {"kind": "simulation_time", "unit": "s"},
  "target_ref": {
    "record_type": "entity",
    "record_id": "sf:entity:synthetic-orbiting-object",
    "revision": 1
  },
  "channels": [
    {
      "channel_id": "position",
      "semantic_type": "position",
      "value_type": "vector3",
      "unit": "m",
      "frame_ref": "sf:frame:synthetic-inertial",
      "expression": {
        "kind": "parametric",
        "equation": ["r*cos(omega*t)", "r*sin(omega*t)", "0"],
        "parameters": {"r": 10, "omega": 0.1},
        "valid_time": [0, 60]
      },
      "interpolation": "analytic_evaluation"
    }
  ],
  "provenance": {
    "algorithm_ref": "sf:algorithm:synthetic-orbit-demo",
    "evidence_class": "EXPERIMENTAL"
  },
  "limitations": ["Synthetic kinematic illustration; not a validated orbit or gravity simulation."]
}
```

This conceptual record is not a schema-valid fixture. The expression requires a future allowlisted evaluator; it must not be executed as arbitrary code.

## 14. Validation and test matrix

Positive fixtures:
- Keyframed scalar and vector channels with units.
- Rational frame rate and explicit time mapping.
- Quaternion channel with convention and normalization.
- Categorical step channel.
- Analytic parametric motion with bounded domain.
- Scientific replay pinned to State and Field revisions.
- Stylized cartoon sequence with explicit fictional status.
- Animation with reduced-motion alternative and captions.

Negative fixtures:
- Missing target Entity or revision.
- Dimensional channel without unit.
- Vector channel without coordinate frame.
- Unbounded expression or arbitrary executable payload.
- Cubic interpolation on categorical state.
- Extrapolation outside valid domain without permission.
- Scientific mode using fictional/presentation-only data without disclosure.
- Unpinned rig, algorithm or renderer dependency.
- Non-deterministic output falsely labelled deterministic.

Semantic tests:
- Scene and animation timebases do not align.
- Quaternion convention differs between source and rig.
- Motion violates declared hard constraint.
- Physics-informed mode silently applies an artistic override.
- Field visualization drops unit or uncertainty.
- Random seed is absent where deterministic replay is claimed.
- Timeline synchronization drifts beyond declared tolerance.

## 15. Performance and resource planning

Declare:
- Target frame rate and resolution.
- Maximum active entities and channels.
- Simulation/evaluation step budget.
- Asset and memory bounds.
- Level-of-detail and fallback policy.
- Offline behavior.
- Preview versus final-render profile.

These are requirements and estimates, not evidence of device performance. Benchmark only on identified hardware/software with recorded conditions.

## 16. Acceptance criteria

- [ ] Animation modes and evidence distinctions approved.
- [ ] Channel typing, units and timebase approved.
- [ ] Interpolation and extrapolation rules approved.
- [ ] TRINE/TRIKA interface boundaries reviewed.
- [ ] Motion and choreography constraints approved.
- [ ] Fluidic field coupling requirements approved.
- [ ] Slygorithm input/output and safety requirements approved.
- [ ] Determinism and reconstruction requirements approved.
- [ ] Scientific/creative presentation separation approved.
- [ ] Positive, negative and semantic fixture plans approved.
- [ ] No animation engine, renderer or physics validation claimed.

## 17. Next dependency

The next layer can specify SF-MOTION-001 in more depth (motion graphs, choreography and rig semantics), SF-SONIC-001 for original sound and music, and SF-RENDER-001 for rendering and visual effects. These should reuse Scene and Asset contracts rather than invent parallel asset registries.
