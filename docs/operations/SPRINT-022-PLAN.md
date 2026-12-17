# Sprint 022 — XXXXXL Store Release Automation and Signing Readiness

**Opened:** 2026-12-16  
**Planned effort:** 90 engineering hours  
**Execution posture:** no new spending; dry-run and synthetic metadata only.  
**Status:** Started; release contract and pipeline specifications are being committed. No store credentials or submissions are used.

## Mission
Turn the six-platform distribution strategy into a controlled, auditable release pipeline design. Establish a machine-readable release manifest, validate metadata and artifact provenance, define per-store upload adapters, and preserve explicit human approval before any external submission or publication.

## Work allocation

| Workstream | Hours | Exit evidence |
|---|---:|---|
| A — Release manifest contract | 12 | Versioned JSON Schema and synthetic fixture |
| B — Manifest validator and tests | 12 | Positive/negative tests and npm command |
| C — Build provenance and artifact integrity | 12 | Commit-to-artifact attestation requirements |
| D — Apple distribution workflow | 12 | iOS/iPadOS/macOS TestFlight and App Store flow |
| E — Google Play workflow | 10 | Internal/closed testing and production track flow |
| F — Microsoft/Linux distribution | 10 | Store/package/repository release paths |
| G — Secrets, signing and approvals | 12 | Credential boundary, protected environments, rollback gates |
| H — Documentation and handoff | 10 | Checklists, readiness matrix, evidence log |
| **Total** | **90** | |

## Deliverables
1. Release Manifest 1.0.0 schema and synthetic example.
2. Local validator and negative regression tests.
3. Store Distribution Automation 001 specification.
4. Build provenance and artifact integrity policy.
5. Per-platform release checklist and approval matrix.
6. Updated repository validation scripts and documentation indexes.

## Distribution architecture
- CI builds immutable candidate artifacts from a tagged, reviewed source commit.
- CI runs contract, unit, integration, accessibility, dependency, signing and package checks appropriate for each platform.
- CI produces checksums, build metadata and provenance linking source commit, workflow run, toolchain and artifact.
- Store adapters upload only to non-production testing tracks by default.
- Production submission/publication requires a separate protected environment and explicit human approval.
- Store API credentials are held only in protected CI secret storage; never committed to repository files, fixtures, logs or client apps.
- Upload retries must be idempotent or reconcile remote state before retrying.
- Rejected uploads are preserved with actionable, secret-scrubbed diagnostics.
- Rollback means halt promotion and submit a corrected build; do not assume stores can instantly remove an already distributed version.

## Platform release targets

| Platform | Candidate artifact | Initial distribution | Production channel |
|---|---|---|---|
| iOS | Signed IPA/archive | TestFlight | Apple App Store |
| iPadOS | Signed IPA/archive | TestFlight | Apple App Store |
| macOS | Signed app/pkg/dmg as applicable | TestFlight or notarized direct test | Mac App Store or signed notarized distribution |
| Windows | MSIX/MSIXBundle or signed installer | Private flight/test | Microsoft Store or signed direct distribution |
| Linux | AppImage/deb/rpm/Flatpak as selected | Test repository/channel | Stable repository/release channel |
| Android | Signed AAB | Play internal/closed testing | Google Play production track |

Final package formats and distribution choices remain subject to framework and platform validation.

## Required controls
- No credentials in Git, client binaries, build logs or manifest.
- Signing keys/certificates stored in protected CI secret facilities or platform-managed signing services.
- Least-privilege store roles and separate test/production credentials.
- Two-person or equivalent explicit approval for production promotion where supported.
- Artifact digest verification before upload and after retrieval where provider supports it.
- Version/build-number uniqueness and release-channel compatibility.
- Privacy labels, age ratings, export/compliance answers and store metadata reviewed by an authorized human.
- SBOM/dependency scan and vulnerability disposition attached to release evidence.
- No store submission or publication triggered by a pull request from an untrusted fork.

## Acceptance gates
- [ ] Manifest schema and synthetic fixture validate.
- [ ] Negative tests reject malformed platform identifiers, missing artifact provenance and credential-like fields.
- [ ] Validator command is integrated into validate:all.
- [ ] Every platform has a defined candidate artifact, testing channel, production channel and approval owner.
- [ ] Workflow permissions, secrets, signing and environment protection are specified.
- [ ] Dry-run output reports intended actions without network uploads.
- [ ] No production submission or publication occurs without explicit approval.
- [ ] Runtime validation and workflow evidence are recorded separately from documentation completion.

## Guardrails
No new spending, paid CI minutes beyond existing allowance, developer account purchases, live credentials, signing operations, uploads, store review submissions or production releases. Do not claim an actual store integration exists until a configured and tested adapter is present.

## Next gate
Validate the release manifest and tests in Node.js 20+. Then implement a dry-run-only pipeline that emits an upload plan from validated metadata. Connect provider APIs only after account access, credentials, legal metadata and explicit authorization are confirmed.
