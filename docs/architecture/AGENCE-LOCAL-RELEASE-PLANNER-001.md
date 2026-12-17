# Agence Local Release Planner 1.0.0

The local planner consumes a Sprint 022 release manifest, inspects actual artifact bytes, and compares their SHA-256 digests. It performs local filesystem reads only.

## Invocation

```sh
node scripts/plan-release.mjs --manifest examples/release-manifest/release-candidate-synthetic-1.0.0.json --artifacts-dir ./release-artifacts
```

Exit codes: 0 means every digest matched and the plan is ready for human review only; 1 means invalid input/schema; 2 means one or more artifacts are missing, unreadable, unsafe, non-regular files, or mismatched.

The synthetic Sprint 022 fixture contains placeholder digests and no real binaries. Against an empty directory it must report a blocked plan. This is expected.

## Safety

- No network requests, store APIs, uploads, credentials, signing, or publication.
- Manifest schema validation precedes artifact inspection.
- Filenames are constrained by the manifest schema to a single safe component.
- Real paths are checked to reject symlink escapes.
- SHA-256 is computed from actual bytes.
- Output always sets publication_authorized to false.
- A digest match proves byte equality only; it does not establish authenticity, code signing, security, platform compliance, or store acceptance.

A ready_for_human_review result is not production-ready. Human review of provenance, build logs, signing, privacy, accessibility, metadata, and platform tests remains mandatory.
