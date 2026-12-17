# Agence Store Distribution Automation 001

**Version:** 1.0.0  
**Status:** Design specification; no provider adapter configured.  
**Scope:** iOS, iPadOS, macOS, Windows, Linux and Android.

## 1. Release lifecycle
draft → validated → built → tested → signed → candidate → uploaded_to_test → reviewed → approved_for_production → published

Every transition must have an evidence record. The manifest describes a candidate and is not itself approval to upload or publish.

## 2. Pipeline stages
1. **Source gate:** reviewed protected-branch commit, tagged release candidate, clean dependency and license checks.
2. **Build matrix:** platform-specific runners create immutable candidate artifacts; build number is unique per platform.
3. **Quality gate:** unit/integration tests, accessibility checks, package validation, dependency scanning and platform smoke tests.
4. **Signing gate:** platform signing and notarization using protected CI credentials; no key material enters repository or app.
5. **Provenance gate:** record source commit, workflow run, runner/toolchain versions, artifact filename, SHA-256 digest and SBOM reference.
6. **Dry-run gate:** validate manifest, verify artifacts/digests and emit planned provider action without network upload.
7. **Testing distribution:** upload only to internal/closed testing after a separately configured provider adapter and authorized release operator approval.
8. **Production gate:** protected environment, explicit human approval, completed privacy/age/export/compliance metadata and release checklist.
9. **Post-release:** monitor review status/crashes, preserve evidence, halt promotion on failure and prepare a corrected candidate.

## 3. Provider-specific paths

### Apple: iOS, iPadOS and macOS
- Build/sign using supported Apple toolchains on an authorized macOS runner.
- Validate bundle identifiers, version/build numbers, entitlements, privacy manifests and signing identity.
- Upload iOS/iPadOS candidates to TestFlight; macOS distribution path is selected per product decision (Mac App Store or signed/notarized direct distribution).
- App Store Connect API credentials are restricted to the minimum role and stored in protected CI secrets.
- Human review verifies screenshots, description, privacy nutrition labels, age rating, export compliance and regional availability.

### Google Play: Android
- Produce signed Android App Bundle (AAB); verify package ID, version code, signing configuration and target API policy.
- Upload first to internal testing, then closed testing; production promotion requires protected approval.
- Service account access is least-privilege and stored only in protected CI secrets.
- Human review verifies data safety, content rating, app access instructions, privacy policy and listing assets.

### Microsoft Store: Windows
- Select MSIX/MSIXBundle or other store-supported package after framework/toolchain decision.
- Validate package identity, architecture, signing and Windows App Certification Kit results.
- Use Partner Center integration only after authorized account setup; flight/test before production submission.

### Linux
- Select formats based on supported desktop environments and maintenance capacity (e.g. Flatpak, deb/rpm, AppImage).
- Sign repository metadata/packages where supported; publish first to a test channel.
- Provide checksums, release notes, supported distributions and rollback instructions.

## 4. Secrets and signing boundary
- Store credentials, certificates and private keys are never committed to Git or included in app binaries.
- Use protected CI secret storage, short-lived credentials where supported, least privilege and environment scoping.
- Never expose secrets to untrusted pull-request workflows or print them in logs.
- Rotate/revoke credentials after suspected exposure; record key identifiers and validity metadata, not private material.
- Separate testing credentials/roles from production roles where provider supports it.

## 5. Artifact provenance
Each artifact record binds platform, format, filename, build number and SHA-256 to the source commit. A production-grade implementation should also retain workflow run identity, toolchain versions, SBOM, signing verification and provenance attestation. Hash equality proves byte identity, not that a build is safe or trustworthy by itself.

## 6. Retry, idempotency and recovery
- Before retrying an upload, query provider state using package identity/version/build number and reconcile whether the first attempt succeeded.
- Never blindly create duplicate releases or increment version numbers without recording the reason.
- Preserve provider response identifiers and sanitized failure summaries.
- A failed candidate is quarantined; only a new reviewed candidate proceeds.
- Rollback stops further promotion and prepares a fixed release; it cannot guarantee removal of already installed client software.

## 7. Human approval policy
CI may validate, build, sign, prepare and upload to an explicitly authorized testing track only when configured. Production submission/publication is blocked until an authorized human approves the exact candidate digest and metadata. The approval record includes actor, timestamp, commit, artifact digest, destination and scope.

## 8. Current implementation boundary
This repository currently contains a release manifest contract, synthetic fixture and validation source. It does not establish working Apple, Google, Microsoft or Linux provider credentials/adapters, native build runners, signed artifacts or store submissions. Treat all distribution paths as planned until separately implemented and evidenced.
