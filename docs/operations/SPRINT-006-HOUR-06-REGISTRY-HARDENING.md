# Sprint 006 — Hour 06: Operation Registry Input Hardening

Status: Schema and validator cases committed; validation execution pending.

## Changes

- Registry descriptions must contain visible non-whitespace content and cannot be padded with leading/trailing whitespace.
- Resource scope entries must contain visible content and cannot be whitespace-only.
- Evidence requirement identifiers use a constrained lowercase identifier grammar.
- Adapter identifiers and legacy mapping transport/field identifiers use constrained grammars.
- Legacy numeric mapping values cannot be negative.
- Added negative schema-validation cases for blank descriptions, blank resource scopes, blank evidence identifiers, invalid adapter IDs, negative mappings, and blank approver identities.

## Compatibility note

The registry is still a proposed 1.0.0 contract and numeric Make mappings remain unassigned. The schema hardening does not enable any operation or approve any legacy mapping. Existing valid fixture values remain within the tightened rules.

## Verification

Schema and validator source are committed. Hosted CI remains blocked before jobs are created, so no schema-test pass is claimed.
