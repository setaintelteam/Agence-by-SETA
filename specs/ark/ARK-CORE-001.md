# ARK-CORE-001 — Digital Archive and Recovery Architecture

**Revision:** 0.1  
**Status:** Preliminary architecture  
**System:** SETA ARK-001

## 1. Objectives

Create an offline-capable, inspectable archive for books, specifications, software, datasets, accession metadata, and recovery instructions. Prioritize open formats, provenance, integrity checks, portability, and independently verified copies.

## 2. Logical subsystems

1. **Master repository:** canonical source-controlled manuscripts, specifications, schemas, and software.
2. **Arithmetic registry:** versioned equations, definitions, units, assumptions, and test cases.
3. **TRINE reference layer:** balanced-ternary arithmetic and TAM concepts as proposed SETA specifications.
4. **TRIKA policy layer:** threefold language and isolation concepts as proposed SETA specifications.
5. **Vitalistics research registry:** biological models, evidence levels, assumptions, datasets, and validation status.
6. **Biological accession registry:** accession metadata and partner references; not a replacement for physical samples.
7. **Portable archive:** replaceable local storage and an optical archival copy.
8. **Integrity and recovery:** checksums, manifests, signed releases, restore procedures, and periodic recovery drills.

## 3. Proposed repository layout

```text
ark/
  README.md
  books/
    catalogue/
    manuscripts/
    translations/
  arithmetic/
    registry/
    calculators/
    test-vectors/
  vitalistics/
    foundations/
    cellular/
    molecular/
    neural/
    organs/
    fluids/
    regeneration/
    longevity/
    environment/
  biology/
    accessions/
    protocols/
    partner-register/
  archive/
    manifests/
    recovery/
    media-profiles/
  schemas/
  tests/
```

## 4. Metadata contract

Each archived object should carry:
- `id`, `title`, `version`, `created_at`, `updated_at`
- `object_type`, `language`, `format`, `license`, `rights_holder`
- `source_refs`, `author_or_origin`, `provenance`
- `evidence_class`: established, supported, preliminary, hypothesis, speculative, or unknown
- `validation_status`, `review_date`, `reviewer`
- `sha256`, `size_bytes`, `replica_locations`
- `sensitivity`, `access_policy`, `export_restrictions`

Sensitive biological location data and personal information require access controls and must not be placed in public repository files.

## 5. Format strategy

Prefer Markdown, plain text, CSV, JSON, JSON Schema, and source formats with documented specifications. Provide human-readable exports for critical records. Use PDF for fixed-layout reading copies, not as the sole editable source. Preserve original source files and record conversion tools and versions.

## 6. Integrity and redundancy

- Generate SHA-256 checksums for each release artifact.
- Create a signed manifest for each archive snapshot.
- Keep at least three copies, on at least two media types, with one geographically separate/offline copy as a target policy.
- Verify checksums after copying and on a scheduled basis.
- Perform periodic full restore tests to independent hardware.
- A checksum proves file identity relative to a known digest; it does not prove factual accuracy, authenticity of the original source, or media longevity.

## 7. Offline access and security

- Core catalogue, books, schemas, and recovery instructions must remain readable without network access.
- Use least-privilege access for write operations.
- Separate public knowledge from restricted accessions, credentials, private member data, and sensitive location records.
- Encrypt restricted data at rest and in transit; store recovery keys separately under a documented custody process.
- Do not store API keys or secrets in the repository or tablet archive.
- Use signed releases and reviewable change history.
- Security claims must be scoped and tested. No system is “unhackable”; the target is risk reduction, defense in depth, recoverability, and prompt detection.

## 8. Optical archive strategy

Start with commercially available archival media and documented readers. Treat laser-written glass as a future research pathway requiring independent write/read qualification, error-rate characterization, environmental testing, and long-term institutional support. Do not claim quantum storage or quantum computing.

## 9. Recovery objectives

Define recovery point and recovery time objectives per dataset class. At minimum, test:
- Restore catalogue and book collection from offline media.
- Rebuild index from source documents.
- Validate all checksums.
- Restore software from tagged source and pinned dependencies.
- Recover restricted metadata using the approved key-custody procedure.
- Verify that a second person can execute the recovery runbook.

## 10. Capacity planning

A 200 GB initial planning allocation may be used for a first prototype archive, but it is not a final capacity requirement. Size actual storage from measured manuscript, dataset, media, and replica needs; reserve expansion capacity.

## 11. Acceptance gates

No archive is declared preserved until the manifest is complete, checksums verify, replicas are independently accessible, formats are readable with documented tools, and a restore test succeeds. No biological accession is declared preserved solely because metadata exists.
