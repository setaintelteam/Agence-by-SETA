# SF-ASSET-001 — Creative Asset Registry Specification

**Version:** 0.1.0  
**Status:** Draft for owner review  
**Maturity:** L2 — logical registry specification; no asset service or storage implementation  
**Depends on:** SF-DATA-001, SF-SCENE-001, SF-INT-001, SF-RESEARCH-001

## 1. Purpose

Define how SEPTILLION FLUIDIC identifies, versions, attributes, reviews and reuses creative and technical assets.

Assets include original characters, concept art, backgrounds, textures, models, rigs, animations, sound effects, music, voice recordings, scripts, fonts, shaders, datasets, educational diagrams, rendered frames, video, documents and software packages.

The registry is a logical catalog and provenance contract. It does not create a storage backend, guarantee ownership, perform copyright clearance, or establish a market valuation.

## 2. Registry principles

1. Every asset has a stable identity independent of filename or storage location.
2. Every revision has an immutable content digest and provenance.
3. Creator, contributor, source and rights status are explicit.
4. Ownership claims are recorded as claims with evidence, not assumed from upload.
5. Third-party material is identified, licensed and attributed.
6. Generated assets record model/tool, prompts or production inputs where legally and operationally appropriate.
7. Personal data, likeness, voice and confidential material receive separate review.
8. Scene and package references pin asset revisions.
9. Superseded assets remain traceable; deletion and retention follow policy.
10. Asset status and commercial value are separate concepts.

## 3. Identity and envelope

Provisional record ID: `sf:asset:<stable-id>`  
Provisional schema ID: `urn:seta:schemas:septillion-fluidic:creative-asset:1.0.0`  
Provisional path: `schemas/septillion-fluidic/creative-asset/1.0.0.schema.json`

An asset record should include:
- Stable asset ID.
- Asset type and subtype.
- Display name and description.
- Revision and lifecycle status.
- Creation and modification metadata.
- Content digest and media type.
- Storage locator/reference.
- Creator and contributor references.
- Source/provenance references.
- Rights and distribution status.
- Review and validation references.
- Related assets and dependencies.

File path is not identity. Renaming or moving an asset does not create a new identity if its content and intended role are unchanged. A substantive change creates a new revision; a derivative may receive a new asset identity with a parent/derivation link.

## 4. Asset taxonomy

Proposed top-level types:
- `image`: illustration, frame, texture, icon, diagram, photograph.
- `model_3d`: geometry, mesh, material, rig, environment.
- `animation`: clip, motion capture, procedural motion, sequence.
- `audio`: music, score, sound effect, ambience, dialogue, voice.
- `video`: rendered sequence, source footage, preview.
- `text`: script, caption, transcript, lesson, narrative, documentation.
- `data`: dataset, field payload, scientific source, fixture.
- `software`: shader, plugin, package, script, configuration.
- `font`: typeface and font resources.
- `document`: design brief, storyboard, research note, production sheet.
- `composite`: collection, bundle, scene package, release package.

Subtype vocabulary should be domain-owned and versioned. Avoid one giant enum that requires a central change for every new media format.

## 5. Content integrity and storage references

Each file-backed revision should identify:
- Media type and format.
- Byte length.
- Cryptographic content digest and algorithm.
- Storage provider/namespace and opaque locator.
- Optional alternate renditions and previews.
- Encoding/compression details where needed.
- Verification timestamp and verification result.

The digest verifies content identity, not ownership or safety. A storage locator is not public permission. Do not expose private storage URLs or secrets in public manifests.

Large content remains external to the manifest. A manifest may include bounded text metadata, but should not embed arbitrary video, audio, mesh or dataset payloads.

## 6. Provenance and production lineage

Record, as applicable:
- Human creator/contributor and role.
- Source project and task.
- Parent asset or derivative source.
- Software/tool and version.
- Model/provider and version when AI-assisted.
- Generation/production date.
- Prompt, brief or parameter reference where permitted.
- Dataset/source references.
- Manual edits and transformations.
- Review and approval history.

For generated media, provenance must not imply that a model is the legal author or rights owner. The human/entity rights position must be determined under applicable terms and law.

## 7. Rights and license model

Rights status vocabulary:
- `original_claimed`
- `third_party_licensed`
- `public_domain_claimed`
- `open_license`
- `permission_pending`
- `restricted`
- `unknown`
- `disputed`

Required rights metadata:
- Claimant/rightsholder, if known.
- License name and version or written permission reference.
- Source URL or acquisition record.
- Attribution text and placement requirements.
- Territory, term, media, audience and commercial restrictions.
- Derivative-work permissions.
- Evidence and reviewer.
- Review date and next review trigger.

Do not label an asset "copyright-free" merely because no notice is visible. Do not treat repository access, public visibility or a GitHub license as proof of exclusive trademark or ownership rights. Trademark, copyright, patent, publicity and privacy issues are distinct.

A rights review status is a workflow record, not legal advice or a guarantee of clearance.

## 8. Likeness, voice and personal data

Assets depicting identifiable people or containing recognizable voices may require:
- Identity/consent evidence.
- Scope and duration of consent.
- Permitted uses and distribution channels.
- Revocation/withdrawal process where applicable.
- Age and guardian review where relevant.
- Sensitive-data assessment.
- Retention and deletion rules.

Do not use personal likeness, voice or private media in public releases without documented authorization. Apply stricter access controls to private source files and unredacted production records.

## 9. Asset lifecycle

Proposed lifecycle:
`PROPOSED → INTAKE → REVIEW → APPROVED → IN_PRODUCTION → RELEASED → SUPERSEDED / WITHDRAWN / ARCHIVED`

Additional states:
- `QUARANTINED`: security, rights or provenance concern.
- `REJECTED`: fails acceptance.
- `EXPIRED`: license/permission term ended.
- `DELETED`: removed under authorized retention process; tombstone and audit rules apply.

Lifecycle status is not a rights determination. An asset can be technically approved but legally restricted, or rights-cleared but technically unreviewed.

## 10. Derivatives, variants and collections

Distinguish:
- Revision: changed content for the same asset identity.
- Derivative: new asset derived from another asset.
- Variant: alternative format, resolution, language, crop, mix or platform profile.
- Collection: references multiple assets without absorbing their identity.
- Composite package: versioned set of assets and dependency manifest.

Each relationship identifies direction, purpose, transformation, source revision and applicable rights inheritance. Rights do not automatically expand through derivative creation.

## 11. Validation and security

Structural validation:
- Required identity, type, digest, media type and status.
- Bounded metadata and dependency count.
- Valid reference shapes and revision identifiers.

Integrity validation:
- Digest matches retrieved content.
- Declared byte size and media type are consistent.
- Variant/derivative lineage resolves.
- Storage reference is authorized.

Safety review:
- Malware and active-content scanning where applicable.
- Media parser limits and decompression bounds.
- Untrusted embedded scripts/macros disabled.
- External links and remote resources reviewed.
- Personal data and likeness controls applied.

Rights review:
- Source and license evidence recorded.
- Attribution obligations captured.
- Intended distribution checked against permissions.
- Conflicts and unknowns quarantined.

A schema pass is not a security scan, copyright clearance or ownership determination.

## 12. Illustrative synthetic asset record

```json
{
  "schema_id": "urn:seta:schemas:septillion-fluidic:creative-asset",
  "schema_version": "1.0.0",
  "record_id": "sf:asset:synthetic-neptune-concept-001",
  "record_type": "asset",
  "revision": 1,
  "status": "proposed",
  "asset_kind": "image",
  "subtype": "concept_art",
  "title": "Synthetic Neptune Blue-Hour Study",
  "media": {
    "media_type": "image/png",
    "byte_length": 0,
    "digest": {"algorithm": "sha256", "value": "PENDING_CONTENT_DIGEST"},
    "storage_ref": "pending://synthetic-fixture"
  },
  "provenance": {
    "origin_kind": "synthetic_fixture",
    "creator_ref": "sf:actor:fictional-demo-creator",
    "tool_refs": [],
    "derived_from": []
  },
  "rights": {
    "status": "original_claimed",
    "evidence_refs": [],
    "review_status": "pending"
  },
  "limitations": ["Illustrative metadata only; no image file exists and no ownership determination is made."]
}
```

The example intentionally contains a pending digest and placeholder locator; it is not a valid released asset and must fail release validation until real content and evidence are supplied.

## 13. Validation matrix

Positive fixtures:
- Original image with verified digest and rights evidence.
- Licensed music with attribution and permitted distribution.
- Derivative model with parent revision and transformation record.
- Language variant linked to source asset.
- Composite scene package with pinned dependencies.
- Restricted private source with access controls.

Negative fixtures:
- Missing asset identity or type.
- Missing content digest for released file.
- Invalid digest or size mismatch.
- Unknown license presented as approved.
- Derivative with missing parent/source.
- Expired license used in new release.
- Public asset record exposing private storage locator.
- Identifiable voice/likeness without required authorization.
- Active script or embedded content without security review.

Semantic tests:
- Asset revision referenced by Scene does not exist.
- License does not permit target commercial or distribution use.
- Attribution obligation omitted from release.
- Claimed original asset contains unreviewed third-party source.
- AI/tool provenance is misrepresented as human ownership determination.
- Withdrawn asset remains in an active public package.

## 14. Registry operations and governance

Future operations should include:
- Register new asset.
- Add revision.
- Register derivative/variant.
- Verify digest.
- Attach provenance and rights evidence.
- Approve/restrict/quarantine/withdraw.
- Resolve dependencies for a Scene or release.
- Export an asset manifest and attribution report.

All mutations require actor identity, authorization, reason, timestamp and audit record. Do not build a new storage platform as part of this specification.

## 15. Acceptance criteria

- [ ] Asset identity and revision rules approved.
- [ ] Asset taxonomy and subtype ownership approved.
- [ ] Digest, media and storage-reference semantics approved.
- [ ] Provenance and AI-assisted production records approved.
- [ ] Rights/license and attribution workflow reviewed.
- [ ] Likeness, voice and personal-data safeguards reviewed.
- [ ] Derivative, variant and collection relationships approved.
- [ ] Security and integrity checks separated from rights review.
- [ ] Positive, negative and semantic fixtures approved.
- [ ] No ownership, clearance or commercial valuation claim made without evidence.

## 16. Next dependency

Scene and Asset contracts provide the production substrate for SF-ANIM-001, which will define arithmetic-driven animation timelines, motion channels, interpolation, choreography and synchronization with canonical state and event records.
