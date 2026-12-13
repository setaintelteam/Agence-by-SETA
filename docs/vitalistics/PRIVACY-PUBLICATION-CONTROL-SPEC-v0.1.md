# Privacy and Publication Control Specification

- Specification: PPC-001
- Version: 0.1
- Status: Documentation / design only
- Related seed: RND-PERSONAL-2026-12-12-002

## Purpose

Prevent sensitive personal accounts from being exposed through public repository records, automated summaries, agent outputs, logs, or generated books without informed user approval.

## Classification levels

| Level | Intended use | Default publication |
|---|---|---|
| PRIVATE | Intimate personal details, sensitive memories, contact information, raw media | Never public |
| RESTRICTED | Sensitive summaries, unverified allegations, identifying relationship details | Never public |
| PUBLIC-SUMMARY | Minimal, non-identifying project or methodology summary | May be public only after explicit approval |

## Default-deny rules

1. New personal records default to PRIVATE.
2. Sensitive summaries default to RESTRICTED.
3. Public repository publication requires a preview of the exact content and explicit approval.
4. Silence, prior publication, or a general request to log it does not authorize publication of intimate details.
5. Never include names or identifying allegations about third parties in public summaries unless specifically necessary, lawful, and explicitly approved.
6. Do not publish private media, raw transcripts, precise location histories, or sensitive health information as a convenience.
7. Agents may draft redacted summaries but may not self-approve publication.
8. If a requested destination is public, warn the user and offer a privacy-preserving alternative.

## Redaction procedure

- Identify direct identifiers and indirect identifiers.
- Remove unnecessary intimate details.
- Attribute interpretations and allegations to the source.
- Label unverified statements as unverified.
- Preserve material uncertainty and corrections.
- Review the final preview for re-identification risk.
- Obtain explicit approval for the exact preview and destination.

## Access and retention

The future implementation should support role-based access, least privilege, access logs, retention labels, export controls, and deletion/retention workflows consistent with applicable obligations. No claim is made that these controls currently exist in the repository.

## Acceptance criteria

- PPC-001: Default classification is PRIVATE.
- PPC-002: No agent can publish a personal record without explicit approval.
- PPC-003: Public summaries contain no unnecessary intimate or identifying details.
- PPC-004: User sees the exact content and destination before approval.
- PPC-005: Automated cross-references do not expose restricted source text.
- PPC-006: Failed or missing approval blocks publication.

## Current repository note

The repository is public. The current personal R&D record is a privacy-preserving summary, not a private storage location. Do not place raw personal narratives or sensitive media in this repository.
