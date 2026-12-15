# SVSIK Sprint 003 — Challenge Engine

**Branch:** `sprint/svsik-003-challenge-engine`  
**Mode:** Synthetic fixtures; no external spend; no production deployment.

## Work packages

1. Implement process-local challenge issue/consume reference engine.
2. Bind challenges to configured HTTPS origin, RP ID, purpose, and expiry.
3. Enforce single-use semantics, including failed response attempts.
4. Add deterministic tests for expiry, replay, and binding mismatches.
5. Document production gaps and explicitly distinguish envelope validation from authenticator verification.

## Acceptance criteria

- Challenge material comes from Node's operating-system-backed cryptographic random API.
- Expired, replayed, unknown, malformed, or mismatched responses fail closed.
- Failed attempts consume the challenge.
- Tests use synthetic account references and example.invalid origins only.
- Documentation makes no claim of production readiness or signature verification.

## Not in scope

Real user onboarding, identity documents, provider tokens, live ID.me/Login.gov integrations, production sessions, custom cryptographic algorithms, distributed persistence, and authorization to protected services.

## Verification status

Files are committed to the sprint branch. Tests must be run in the repository's Node.js 20+ CI environment before merge; a successful code write is not test evidence.
