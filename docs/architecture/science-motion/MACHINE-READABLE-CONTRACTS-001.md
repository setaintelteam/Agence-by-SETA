# Science Motion Machine-Readable Contracts 001

**Sprint:** 004  
**Branch:** `science-motion/machine-readable-contracts-004`  
**Schema dialect:** JSON Schema Draft 2020-12  
**Contract version:** 1.0.0  
**Status:** Initial structural contracts; runtime validation pending.

## Contract catalogue

| Contract | Schema path | Purpose |
|---|---|---|
| Research brief | `schemas/science-motion/research-brief/1.0.0.schema.json` | Defines question, learning objective, audience and domain |
| Claim register | `schemas/science-motion/claim-register/1.0.0.schema.json` | Links statements to evidence, scene references and review state |
| Model card | `schemas/science-motion/model-card/1.0.0.schema.json` | Records model category, assumptions, validation and limitations |
| Simulation run | `schemas/science-motion/simulation-run/1.0.0.schema.json` | Captures solver, parameters, conditions, status and measured resources |
| Storyboard | `schemas/science-motion/storyboard/1.0.0.schema.json` | Defines scene order, duration, narration, visuals and claim links |
| Render manifest | `schemas/science-motion/render-manifest/1.0.0.schema.json` | Records renderer, scene identity, output properties and reproducibility |
| Accessibility review | `schemas/science-motion/accessibility-review/1.0.0.schema.json` | Records checks, issues and reviewer decision |
| Asset rights register | `schemas/science-motion/asset-rights-register/1.0.0.schema.json` | Tracks creators, source, license status and approval |

## Lifecycle and references

The intended chain is:

`ResearchBrief -> ClaimRegister -> ModelCard -> SimulationRun (when applicable) -> Storyboard -> AnimationScene -> RenderManifest -> AccessibilityReview -> ReleaseReview`.

The asset-rights register is referenced by any stage that uses external or generated assets. IDs are stable references; the schema does not yet enforce cross-file referential integrity. A future semantic validator must verify that referenced claim IDs, scene IDs, model IDs and asset IDs actually exist and belong to the same animation/version.

## Synthetic examples

Matching synthetic fixtures are provided under `examples/science-motion/contracts/`. They demonstrate the shape of each record and are checked by the contract test suite. Placeholder URLs and asset identifiers are intentionally non-operational; they are not evidence of generated media, rights clearance or publication.

## Validation boundary

The initial validator compiles all eight schemas with the repository's existing AJV 2020 and ajv-formats dependencies. Tests verify schema compilation, rejection of empty objects, stable schema metadata and the eight matching synthetic fixtures. This does **not** yet validate complete example records, cross-document references, scientific correctness, simulation validity, accessibility quality or release readiness.

## Versioning

- Additive optional fields may be considered for a compatible minor schema release.
- Changes to required fields, value meaning, identifier format or validation semantics require a new major schema version/path.
- Never silently rewrite historical records to match a new schema.
- Each record should include schema_version and its own stable ID.
- Preserve the exact schema used to validate a reviewed artifact.

## Safety and governance

- Use synthetic examples; do not commit private health records, credentials or personal data.
- Unknown asset rights are not approved for publication.
- A schema-valid model card is not proof that a model is valid.
- A schema-valid render manifest is not proof that a render exists or passed review.
- Publication remains a separate, explicitly authorized action.

## Next implementation steps

1. Execute `npm run validate:science-motion-contracts` in Node 20+.
2. Add representative valid fixtures for all eight contracts.
3. Implement cross-reference and lifecycle semantic validation.
4. Add integration to the task envelope using bounded, read-only validation tasks.
5. Only then build a deterministic storyboard-to-scene preview adapter.
