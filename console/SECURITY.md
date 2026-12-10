# console.seta security baseline

## Local development boundary

- Bind only to 127.0.0.1.
- Refuse production environment startup.
- Do not expose the local development server through a tunnel, reverse proxy, or public interface.
- Accept only simulation/test task modes and TEST_ONLY authorization.
- Never call Make or any external adapter from the local server.
- Treat the in-memory task store as disposable development state.

## Production identity and access

- Authenticate every human and service caller.
- Authorize every operation server-side; hiding a control in a client is not authorization.
- Use deny-by-default roles and scopes.
- Separate platform administrator, service operator, developer, auditor, and read-only observer permissions.
- Require step-up authentication for role changes, credential rotation, and production enablement.
- Enforce tenant/organization boundaries in both service logic and storage queries.

## Secrets

- Never commit API keys, OAuth tokens, passwords, signing keys, private keys, or production connection strings.
- Use a managed secret store and inject secrets at runtime.
- Store only secret references and metadata in application records.
- Redact secrets from logs, errors, examples, and audit events.

## Task safety

- Validate against the pinned Task Envelope schema and task-specific schema.
- Reject unknown fields and unsupported task types.
- Require idempotency and bounded request sizes.
- Require human approval where policy or consequence requires it.
- Simulation/test modes must not be described as live execution.
- Production/live execution stays disabled until the complete release gate passes.

## SF-001 ledger

Production audit and task state require a qualified durable backend. A local Map, GitHub file, Make execution history, or unqualified Data Store is not SF-001. Ordinary application roles must not silently edit or delete accepted ledger events. Corrections are compensating events.

## Production release gate

1. Threat model and security review.
2. Identity provider, MFA, session revocation, and tested role/scope authorization.
3. Tenant isolation and negative authorization tests.
4. Secret manager and repository secret scan.
5. Qualified SF-001 storage with read-after-write, idempotency, backup, restore, and corruption tests.
6. Durable queue, timeout, cancellation, retry, and dead-letter behavior.
7. Audit integrity, retention, redaction, and access controls.
8. Rate limits, monitoring, alerting, incident response, and rollback.
9. Verified adapter mappings and end-to-end test evidence.
10. Explicit release approval recorded against a commit.

Until all gates pass, console.seta remains a development/test system.
