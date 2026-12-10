# SF-001 Evidence Bundle 001

**Format:** `SF-001-EVIDENCE-BUNDLE-001`  
**Version:** 1  
**Status:** Implementation candidate; tests committed, execution pending.

## Purpose

Package an SF-001 Recovery Audit & Continuity Authority report into a portable JSON object with provenance and a deterministic SHA-256 checksum. The package is designed for offline structural and integrity review.

## API

```js
const service = createSf001EvidenceBundleService({ auditor, clock });
const bundle = await service.createBundle();
const result = service.verifyBundle(bundle);
```

- `createBundle()` calls the injected auditor's `audit()`, validates the report contract, and refuses invalid source audit status.
- `verifyBundle(bundle)` validates the bundle's strict outer shape, provenance/report consistency, report finding statuses/counts, and SHA-256 checksum.
- Verification is local and does not call the source authorities.

## Bundle fields

- `format`, `version`: stable format identifier and version.
- `provenance`: auditor format/version; Recovery and Trust Authority formats; each source sequence and head hash; generated-at value; explicit `caller_supplied_untrusted_clock` marker.
- `report`: audit status, anchor status, source heads, finding counts, and findings.
- `bundle_hash`: SHA-256 over canonical UTF-8 JSON of every preceding bundle field.

Canonical JSON recursively sorts object keys, preserves array order, rejects cycles/non-JSON values, and normalizes negative zero. The same report and clock input produce the same bundle hash.

## Schema and fixtures

- Schema: `schemas/sf-001/evidence-bundle-1.0.0.schema.json` (JSON Schema 2020-12).
- Synthetic report fixtures: `examples/sf-001/evidence-bundle/`.
- Tests: `tests/persistence/sf001-evidence-bundle.test.mjs`.

Fixtures are report fragments with synthetic identifiers and placeholder hashes; they are not signed or authentic production evidence.

## Security and trust boundaries

- SHA-256 checksum detects changes to bundle content when the expected checksum is recomputed. It does not authenticate the creator or prove the report came from honest source authorities.
- No Ed25519 signature, certificate, trusted timestamp, transparency log, or independent witness is included in version 1.
- The generated time comes from a caller-supplied clock and is explicitly untrusted.
- Provenance binds source formats, sequence numbers, and head hashes as reported by the auditor; it does not prove those hashes were independently retained.
- The exporter includes report findings and provenance only. It does not export private keys, approver signatures, raw recovery approvals, or full source audit logs.
- Proposal IDs and key IDs may still be operationally sensitive; callers must apply access control and redaction policy before sharing.
- Verification validates bundle structure and checksum, not the original source logs or quorum signatures. Reviewers needing source authenticity must obtain independently trusted source-head attestations and source audit material through a separately governed process.

## Limitations

No production evidence retention, confidentiality, access control, immutable archive, signed attestation, or trusted time is provided. The module is not a replacement for the Recovery Authority, Trust Authority, or continuity anchor. It does not mutate any source authority or anchor store.

## Maturity

Implementation candidate. Tests are committed but have not been executed. Clean-checkout test execution, schema validation, hosted CI, privacy review, and independent reviewer procedure remain acceptance requirements.
