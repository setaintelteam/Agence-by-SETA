# Quality, Accessibility and Release Readiness Standard 001

**ID:** SSM-QA-001 | **Version:** 1.0.0-draft | **Maturity:** L2 quality standard

## 1. Quality dimensions
Every animation is assessed across factual accuracy and evidence coverage; mathematical correctness and unit consistency; model validity for the stated purpose; visual clarity and semantic fidelity; timing, typography and composition; accessibility and audio independence; asset rights and privacy; technical media integrity; platform-specific packaging; editorial suitability and audience comprehension.

## 2. Required checks

### Research and science
- Material claims have claim IDs and source references.
- Scope, uncertainty and limitations are stated.
- Hypotheses and analogies are not presented as established facts.
- Domain review is recorded.

### Mathematics and computation
- Calculations have reproducible methods and units.
- Known-answer tests or independent checks exist.
- Rounding, precision and normalization are documented.
- Simulation claims are supported by verification and validation evidence.

### Visual and editorial
- Scene sequence supports the learning objective.
- Labels do not contradict narration.
- No unsupported precision or misleading scale is introduced.
- Captions are synchronized and readable.
- The opening does not promise more than the video demonstrates.

### Accessibility
- Captions include meaningful speech and relevant sound cues.
- Essential information is not audio-only.
- Contrast is adequate and color is not the only signal.
- Motion avoids unnecessary flashing and disorienting effects.
- Text remains legible on small screens.
- Narration speed and caption density are reviewed.
- Provide a concise text summary and references.

### Technical
- Output duration, frame rate, dimensions and audio are verified.
- No missing fonts, images or audio assets.
- Render manifest matches the actual output.
- File integrity and playback are checked on supported devices.

## 3. Severity levels
- **Blocker:** factual error, unsafe inference, rights/privacy breach, invalid computation or corrupted media.
- **Major:** inaccessible essential content, missing evidence, misleading visualization or significant timing/audio defect.
- **Minor:** nonessential typography, pacing or polish issue.
- **Suggestion:** optional improvement.

Blockers and majors must be resolved before release approval. Minor issues require documented disposition.

## 4. Review independence
Scientific/domain review, accessibility review and release approval are distinct decisions. A technically valid scene is not automatically accessible or scientifically correct. A successful render is not a release approval.

## 5. Release states
DRAFT -> INTERNAL_PREVIEW -> REVIEWED -> APPROVED_FOR_RELEASE_PREPARATION -> RELEASE_READY -> PUBLISHED.

PUBLISHED is a future external action and remains disabled unless separately authorized. The repository documentation sprint does not publish media.

## 6. Platform package
A future release package should include the video, caption file, title, description, thumbnail, references, accessibility summary, asset rights manifest, review approvals and platform-specific export settings. Platform requirements change and must be checked at release time.

## 7. Corrections after release
Maintain a correction log with affected claim IDs, assets, platforms, severity, owner and resolution. Where an error materially changes the meaning, mark the asset for correction or withdrawal through the platform's authorized process.

## 8. Acceptance checklist
A release approver must verify all required reviews, source links, asset rights, privacy screening, technical checks, captions and final file identity. Missing evidence means not ready.
