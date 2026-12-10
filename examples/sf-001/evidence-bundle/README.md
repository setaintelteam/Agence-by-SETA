# SF-001 Evidence Bundle Fixtures

Fixtures are intentionally small, synthetic, and free of private keys or real operator identities. Hash strings are test placeholders, not signatures or production evidence.

Generate a fresh bundle through `createSf001EvidenceBundleService({ auditor, clock })`; do not treat these fixtures as source-authority attestations.

Expected audit scenarios:
- `clean-valid.json`: both source audit heads present, continuity anchor present, no findings.
- `pending-review.json`: an approved decision has not yet been executed.
- `expired-unexecuted.json`: an approved proposal is beyond its caller-clock validity window.
- `execution-mismatch.json`: deterministic execution event exists but action/target does not match.
- `orphan-event.json`: recovery-prefixed Trust Authority event has no approved proposal.
- `anchor-rollback.json`: retained anchor disagrees with the current source history.

The canonical bundle serializer sorts object keys recursively and hashes the UTF-8 canonical JSON body (all fields except `bundle_hash`) with SHA-256. The checksum is not a digital signature, trusted timestamp, or proof of source authenticity.
