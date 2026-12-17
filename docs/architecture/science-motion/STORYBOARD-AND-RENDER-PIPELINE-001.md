# Storyboard, Scene Composition and Render Pipeline 001

**ID:** SSM-PIPE-001 | **Version:** 1.0.0-draft | **Maturity:** L2 pipeline specification

## 1. Purpose
Specify how a reviewed explanation becomes a storyboard, a declarative scene document and eventually a rendered short-form video.

## 2. Story structure
Each video defines one audience and prerequisite level; one learning objective; one central question; one core explanation; one misconception or limitation to address; one closing takeaway; and references and review status.

A recommended sequence is hook/question, orientation, mechanism or derivation, evidence/limitation, concise recap. This is a flexible teaching pattern, not a guarantee of audience retention.

## 3. Storyboard fields
Each storyboard scene includes scene_id, duration target, purpose, narration, on-screen text, visual description, source/claim IDs, transition, accessibility notes and reviewer status. The storyboard must be understandable before any rendering work begins.

## 4. Scene composition
Use Animation Scene Contract 001 as the canonical structured format. A scene should declare canvas and coordinate conventions; objects and their semantic roles; positions, dimensions and visual hierarchy; animation tracks and easing; captions and timed text; source claim references; alt-text or equivalent descriptive metadata; asset references and license/provenance.

The current scene schema supports a limited set of primitives. Unsupported effects must be recorded as future requirements, not inserted as undocumented extensions.

## 5. Timing and motion
Scene duration, object motion and caption timing must agree. Motion should clarify a transformation or relationship. Avoid decorative movement that obscures labels or suggests a causal relationship not supported by the model. Motion curves are presentation choices unless tied to a physical model; do not confuse easing with physical dynamics.

## 6. Vertical composition
The current target profile is 9:16 at 1080x1920. Keep essential text within a conservative safe area and validate against platform-specific interface overlays before release. Never rely on color alone to communicate category. Use readable type sizes and sufficient contrast.

## 7. Narration and audio
Narration must match the reviewed claims and the on-screen sequence. Record voice source, performer consent, synthesis provider/model and applicable rights. Music and sound effects require documented licenses. Essential information must remain available through captions and visuals when audio is off.

## 8. Render manifest
A future render manifest should capture scene document hash and version; renderer name/version and configuration; asset manifest and asset hashes; output dimensions, frame rate, codec and duration; audio tracks and loudness measurements where supported; render start/end, warnings and status; reproducibility class and known nondeterminism.

No renderer is currently claimed implemented by this specification.

## 9. Preview and iteration
Preview is an internal review artifact. It must be watermarked or otherwise marked as draft where confusion with an approved release is possible. Review feedback references scene IDs and timestamps. Revisions create new versions and preserve prior review decisions.

## 10. Failure handling
Missing assets, invalid scene documents, unsupported effects, audio mismatch, duration drift and render errors block the render or release stage. Do not silently substitute assets or drop narration.

## 11. Acceptance criteria
A pipeline implementation is accepted only after it can transform a fixture into a deterministic preview, preserve scene timing, produce a complete render manifest, and pass visual, audio, accessibility and scientific-fidelity review.
