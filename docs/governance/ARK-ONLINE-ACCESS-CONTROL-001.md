# ARK-ONLINE-ACCESS-CONTROL-001 — Pull, Push and Book Governance

**Status:** L2 governance specification; no identity provider or hosted authorization service is deployed.

## 1. Access model

Roles are logical placeholders and must be mapped to verified identities before deployment:

- Reader: read public or explicitly granted records.
- Contributor: create draft records in permitted books.
- Reviewer: review and annotate proposed records.
- Approver: authorize specified classes of persistent writes.
- Administrator: manage book metadata and role assignments.
- Service agent: perform only narrowly scoped, logged operations.

No role inherits write access merely because it can read.

## 2. Pull rules

PULL is read-only by default. Every response includes record ID, version, access classification, source/provenance, freshness, limitations and whether content is a draft or accepted record.

Restricted records must not be returned to unauthorized callers. Search results must not leak titles, snippets or metadata from inaccessible records.

## 3. Push rules

PUSH creates a draft. Commit requires:
1. authenticated actor;
2. explicit permission for the book and record type;
3. schema validation;
4. privacy and safety review;
5. duplicate and idempotency check;
6. version precondition check;
7. human approval for sensitive or consequential writes;
8. append-only audit event.

No model can approve its own high-impact record. Conflicts create a new conflict record and never overwrite either version.

## 4. Separation of human and animal data

Human health records and canine records have distinct namespaces and permissions. A comparative record may link de-identified, appropriately authorized data, but must not copy sensitive details across scopes.

Collect only what is necessary. Precise household location, daily routine, owner identity and sensitive health information are restricted by default.

## 5. Model-generated content

Model output is labeled as model-generated. It must include model/source identity when available, prompt or method version, evidence links, assumptions and uncertainty. Model consensus is not independent scientific confirmation.

## 6. Audit record

Each write event records actor, operation, target ID, prior version, new version, timestamp, reason, validation outcome, approval reference and result. Audit records are append-only for ordinary users.

## 7. Failure behavior

- Permission denied: reject without partial write.
- Invalid schema: return field-level validation errors.
- Stale version: return conflict and require re-read.
- Duplicate idempotency key: return original result or reject safely.
- Missing evidence: retain UNKNOWN; do not infer.
- Service unavailable: preserve local draft; do not claim sync.
- Partial sync: report exact committed and uncommitted records.

## 8. Release gates

No public deployment until authentication, authorization, privacy review, threat model, backups, restore test, audit integrity, rate limiting and independent security review pass.
