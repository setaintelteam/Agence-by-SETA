# SF-001 Persistence Qualification Cases

**Status:** Test plan only. No backend execution is claimed.

| ID | Test | Required result |
|---|---|---|
| SFQ-001 | Append a valid event | One event recorded; head sequence advances once |
| SFQ-002 | Read immediately after append | Exact event returned under declared consistency guarantee |
| SFQ-003 | Repeat same idempotency key and same canonical request | Original event/result returned; no duplicate |
| SFQ-004 | Reuse key with different request content | Conflict; no new event |
| SFQ-005 | Append using stale expected sequence | Retryable sequence conflict; no partial write |
| SFQ-006 | Concurrent appends to one ledger | Unique contiguous sequence; conflicts safely surfaced |
| SFQ-007 | Read from another tenant namespace | No cross-tenant data disclosure |
| SFQ-008 | Omit tenant/namespace | Hard failure |
| SFQ-009 | Verify a valid hash chain | Verification passes |
| SFQ-010 | Mutate or remove a stored event in a test copy | Integrity verification fails |
| SFQ-011 | Paginate through a stable ledger | No duplicates or missing events under the declared cursor contract |
| SFQ-012 | Create backup and restore to isolated test namespace | Restored head and event set match source manifest |
| SFQ-013 | Corrupt or truncate backup in test copy | Restore rejects or reports integrity failure |
| SFQ-014 | Simulate backend unavailable/capacity exhausted | Explicit failure; no false success acknowledgement |
| SFQ-015 | Verify access controls for read, append, backup, restore | Unauthorized operations denied |
| SFQ-016 | Exercise schema migration on copied test data | Migration is versioned, auditable, and recoverable |

## Required evidence per test

Record:
- test ID and exact test command/action;
- backend product and version;
- adapter version and configuration identifier;
- namespace and data-set identifier (never credentials);
- expected and observed outcome;
- timestamps and relevant event IDs;
- logs with secrets and personal data removed;
- pass/fail and limitations.

## Qualification rule

A test plan, mocked adapter, in-memory store, or successful API response alone cannot qualify durable persistence. PASS requires the declared backend to pass append, read, idempotency, concurrency, isolation, integrity, backup, and restore tests.
