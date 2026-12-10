# Sprint 004 — Audit Event Contract 1.0.0

## Purpose and status

This is a versioned, metadata-only event contract for security and operational audit records. It defines a safe event shape and redaction boundary; it does not create a durable, append-only store, event queue, or tamper-evident ledger.

Schema: `schemas/audit/audit-event-1.0.0.schema.json`  
Executable validator: `src/audit/event.mjs`

## Event fields

- Event identity: version, unique event ID, event type, RFC3339 timestamp.
- Actor: pseudonymous principal reference, optional issuer, and verified boolean. Do not store names, email addresses, raw subject claims, token IDs, or credential material.
- Task: task ID and task type.
- Action and optional opaque resource reference.
- Policy: decision (`ALLOW_TEST_OR_SIMULATION`, `DENY`, or `NOT_EVALUATED`) and machine-readable reason codes.
- Optional opaque approval reference; never embed approval contents or signatures.
- Optional adapter ID/version and normalized result status/error code.
- Correlation ID and optional SHA-256 fingerprint of the idempotency key. Never store the raw idempotency key.

## Event types

`TASK_RECEIVED`, `TASK_VALIDATED`, `AUTHENTICATION_SUCCEEDED`, `AUTHENTICATION_FAILED`, `AUTHORIZATION_DECIDED`, `ADAPTER_STARTED`, `ADAPTER_COMPLETED`, `ADAPTER_FAILED`, `ADAPTER_CANCELLED`, `ADAPTER_TIMED_OUT`.

## Redaction and minimization rules

Never record:
- Passwords, API keys, bearer tokens, cookies, private keys, authorization headers, session credentials, or raw credential/token IDs.
- Raw task payloads, adapter input/output, uploaded file contents, prompts, message bodies, free-text exception messages, or arbitrary metadata.
- Names, email addresses, phone numbers, precise location, or other unnecessary personal data.
- Raw approval documents, signatures, or raw idempotency keys.

Use stable pseudonymous references where attribution is required. Use controlled error codes instead of exception messages. Use opaque resource/approval references and a one-way idempotency fingerprint. Avoid storing a value merely because it is available.

The validator uses a strict allowlist and rejects unknown fields rather than trying to guess how to redact them. Producers must construct events from approved metadata; they must not pass raw request or exception objects into the audit layer.

## Runtime and storage boundaries

- `createAuditEvent` validates and freezes the event structure; it does not persist it.
- No durable storage, append-only property, retention policy, cryptographic signature, or tamper-evidence is claimed.
- No existing dispatcher or command-intake path is silently changed to emit or persist these events.
- A future storage adapter requires separate qualification for access controls, integrity, retention, deletion/legal holds, backup/recovery, concurrency, and operational monitoring.
- Audit event validation is not a substitute for security monitoring or incident response.

## Fixtures and tests

- `examples/audit/valid-audit-event-1.0.0.json`
- `examples/audit/invalid-sensitive-audit-event-1.0.0.json`
- `tests/audit/event.test.mjs`

Run the complete suite with Node.js 20+ and `npm test`. Test execution remains unverified in this environment; committed tests are not evidence of a passing suite.
