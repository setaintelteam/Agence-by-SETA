# SETA Scientific Reference Intake 001

## Purpose
A read-only, provenance-first intake boundary for public scientific references that may later support the Cancer Biology Evidence Graph. It stores source metadata and review decisions; it does not assert scientific correctness.

## Source families
The contract names NCBI, UniProt, Reactome, peer-reviewed publications and user-provided references. Naming a source is not an API integration or endorsement. No network importer is implemented.

## Provenance and review
Each record preserves a stable local ID, source family/name, accession or source identifier, URL, retrieval timestamp, license statement, SHA-256 content hash, intended use, limitations and review metadata. A hash is an integrity fingerprint, not proof of authenticity or validity.

Proposed and in-review records are not approved. Only an explicit reviewed/accept decision with reviewer and timestamp is eligible for consideration. Rejected records are excluded. Superseded records require a replacement link. Automatic import is false; downstream integration must revalidate graph-specific requirements.

## Rights and scientific limitations
A license is recorded but not interpreted by this validator. Human review must inspect actual terms and attribution requirements. Conflicting findings remain separate records. The starter registry is empty; tests use synthetic placeholders only. No clinical recommendations, patient data, intervention, peptide optimization, wet-lab protocol or efficacy inference is produced.
