# SPRINT 004 — Execution Log

**Status:** In progress — dispatcher trust-boundary integration committed; verification blocked  \
**Working branch:** `sprint-004/security-and-contract-hardening`  \
**Base branch:** `sprint-003/native-agence-core-v2`

## 2026-12-10 — Implementation increment 1: contracts

### Added
- `src/identity/boundary.mjs` — injected trusted-verifier boundary; validates normalized issuer, audience, subject, token ID, time claims, and verifier revocation result.
- `tests/identity/boundary.test.mjs` — identity boundary test cases.
- `src/policy/authorize.mjs` — exact-scope authorization evaluator for verified principal/approval inputs; rejects live mode.
- `tests/policy/authorize.test.mjs` — approval binding, expiry, revocation, scope, and live-mode tests.
- `docs/operations/SPRINT-004-IDENTITY-AUTHORIZATION.md` — contract and limitations record.

### Initial commits
- Identity boundary: `203ed4c0a38f9996dfc41b1d468454d37f6209ea`
- Identity tests: `a5b23b6e1a5f0341a85f556494debfc05094e22b`
- Authorization evaluator: `2498926b0a4443bee1128f72a0ab668cb9f375ad`
- Authorization tests: `bbc6e0823a661b0fb75c7dd1558cee36c6271940`
- Contract documentation: `2e251c3ca5f01fd82f8594a154ccf036bd0a24e0`

## 2026-12-10 — Implementation increment 2: dispatcher integration

### Changed
- `src/agence/dispatcher.mjs` now requires an injected `identityBoundary.authenticate(credential)` and an injected `verifyApproval(authorization, principal, envelope)` function.
- The dispatcher compares the authenticated principal subject with the envelope actor, but no longer treats a caller-supplied principal ID as authentication.
- Approval checks bind principal, task, action, resource, expiry, revocation, and requested capabilities.
- Adapter policy receives verifier-returned capability scope, not the untrusted scope from the task envelope.
- Missing verifiers, invalid credentials, unverified approvals, and live mode fail closed.
- `src/agence/index.mjs` exports the identity and authorization contracts.
- Dispatcher tests now use explicit injected test doubles and cover missing credentials, identity mismatch, missing verifiers, unverified approvals, binding/expiry/revocation/scope failures, live-mode rejection, and process-local idempotency.

### Commits
- Dispatcher trust-boundary integration: `19bec472ef6c176194895355e63b4f1f48f5abde`
- Dispatcher integration tests: `eff60e0b3aa3e90126b8cb3d78803fa9d73fc28a`
- Public contract exports: `250789ed1a050855fb6ad0ede7198eca17402342`
- Sprint 004 CI branch filter update: `0fb691365279f1baa45d1e50f63a03210d13d5a5`

### Verification state
- Source and test changes are committed to the Sprint 004 branch.
- **No test pass is claimed.** The local Node.js test suite has not yet been executed.
- GitHub Actions push records currently report `startup_failure` with no jobs. The workflow ID returned by GitHub currently reports state `deleted`; hosted CI is therefore not providing executable test evidence. Updating the branch filter alone did not restore the workflow.
- Pull request creation was previously blocked by GitHub because the connected account must verify at least one email address.
- The repository has not been merged and no production integration is active.

### Known limitations
- No cryptographic identity verifier or identity provider is included; the verifier must be injected by a future trusted integration.
- No approval signature/provenance verifier or approval service is included; the injected verifier must establish authenticity before returning `verified: true`.
- Adapter callbacks are trusted JavaScript and are not sandboxed.
- Idempotency remains process-local; there is no durable queue or event store.
- No live execution, production integration, paid infrastructure, or Make retirement occurred.

### Next actions
1. Restore/enable the repository's GitHub Actions workflow from the default branch, then confirm a real job starts.
2. Run `npm test` with Node.js 20+ in a clean checkout and record the exact pass/fail output.
3. Review dispatcher API compatibility and the approval-verifier contract before integration into any service boundary.
4. Continue S4-03 adapter contracts and fixtures.
5. Continue S4-04 audit-event schema and redaction rules.
