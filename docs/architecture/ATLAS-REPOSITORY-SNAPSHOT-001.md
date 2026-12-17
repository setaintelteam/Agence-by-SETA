# ATLAS Repository Snapshot 001

**Version:** 1.0.0  
**Maturity:** imported, bounded, read-only metadata  
**Implementation:** `src/atlas/repository-snapshot.mjs`

## Purpose

Provide a safe repository metadata view in ATLAS without giving the application a live GitHub connection or repository-operation capability.

## Contract

The versioned response includes repository identity, snapshot commit/tree identifiers, provenance, a branch sample, a tree sample, observed/included counts, truncation flags and explicit disabled capability flags. The snapshot is exposed only through:

`GET /v1/atlas/repository-snapshot`

The endpoint accepts no query parameters. The browser client uses same-origin GET and validates the response before rendering.

## Provenance and freshness

The current checked-in snapshot is anchored to commit/tree `2d41a424be2de0ee1c49ce6c7a151c5dd2c2628a`. The source response reported 516 tree entries; the checked-in sample includes 32. The branch listing observed 100 records and includes only a selected subset. The source did not provide a trustworthy capture timestamp, so `captured_at` remains null.

This is imported metadata and may be stale. The branch selector changes displayed metadata only; it does not fetch a different tree. The application does not call GitHub.

## Safety properties

- No GitHub token, provider SDK or credential is included in browser code.
- No file-content reader, arbitrary URL fetch, clone, write, build, deploy or external execution is enabled.
- Snapshot paths and URLs are inert display metadata, not commands or fetch instructions.
- Truncation and missing capture time must remain visible.
- Repository metadata does not prove a branch is current, tested, deployable or production-ready.

## Future provider-backed refresh

A future live integration requires explicit user authorization, server-side least-privilege credentials, bounded pagination, rate-limit handling, cache/freshness rules, audit evidence, secret isolation and a separate security review. Repository mutation or build/deploy operations require separate capabilities and approval boundaries.

**Maturity boundary:** this contract describes an imported read-only snapshot, not a live repository explorer or remote development environment.
