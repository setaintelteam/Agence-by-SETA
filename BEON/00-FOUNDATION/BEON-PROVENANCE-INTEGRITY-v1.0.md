# BEON Provenance and Integrity Manifest — v1.0

**Status:** Proposed standard  
**Purpose:** Track where evidence came from and whether a stored copy has changed.

## 1. Principles

- Preserve original files unchanged whenever lawful and safe.
- Work from copies when annotating, cropping, enhancing, redacting, or converting.
- Record what is known about source and capture time; do not infer missing metadata.
- Keep sensitive originals private. Public repositories should contain minimized descriptions or approved redacted copies.
- Integrity checks establish whether bytes match a prior digest. They do not establish authenticity, context, or truth.

## 2. Manifest fields

| Field | Description |
|---|---|
| evidence_id | Stable identifier |
| record_id | Parent BEON record |
| filename_or_private_locator | Neutral filename or protected storage reference |
| media_type | Known file type |
| source | Person/device/system that supplied the item, minimized |
| captured_at | Capture time, if known; include timezone |
| received_at | Time received by the record keeper |
| original_status | Original / copy / export / unknown |
| transformations | Each edit or conversion, with date and operator |
| hash_algorithm | Algorithm used, e.g. SHA-256 |
| hash_value | Digest of the exact file bytes |
| hashed_at | Time the digest was calculated |
| custody_events | Access, transfer, or storage events |
| access_class | Public / internal / restricted |
| review_status | Unreviewed / reviewed / disputed |

## 3. Hash procedure

1. Identify the exact file and preserve it without modification.
2. Calculate a cryptographic digest using a documented, trusted implementation.
3. Record the algorithm, digest, file size, and calculation time.
4. Recalculate after transfer when integrity verification is needed.
5. Compare digests exactly; if they differ, investigate whether the file changed or a different representation was hashed.
6. Hash working copies separately and link them to the original evidence ID.

A hash is a change-detection reference, not a digital signature unless an appropriate signing process is separately implemented. A hash does not prove who created a file or when it was created.

## 4. Chain-of-custody event format

Each event should include:

- event ID
- evidence ID
- date/time and timezone
- action (received, copied, transferred, accessed, sealed, reviewed)
- from/to role or anonymized custodian
- reason
- file state before and after
- notes and exceptions

Do not publish personal addresses, device serial numbers, account identifiers, or private contact details in public manifests.

## 5. Missing or uncertain provenance

Use explicit values: Unknown, Not supplied, Not captured, or Not reviewed. Do not fill gaps from assumptions. If metadata is absent or inconsistent, document that limitation.

## 6. Acceptance criteria

- Every evidence item has a stable ID.
- Original versus copy status is stated or marked unknown.
- Hashes identify the exact bytes and algorithm.
- Transformations are recorded.
- Custody gaps are visible.
- Privacy classification is set before publication.
- No claim of authenticity or truth is derived from a hash alone.
