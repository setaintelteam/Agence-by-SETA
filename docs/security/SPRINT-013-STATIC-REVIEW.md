# Sprint 013 — Static Security Review

**Review type:** repository-scoped static review  
**Status:** Initial review complete; independent review remains pending  
**Reviewed implementation baseline:** `e6887409ab1c1f94c8b1560272ec001ccb5910c5`  
**Hosted evidence:** Book-OS `49190647867`; Registry/Authorization `49190647894`; Task Envelope `49190647876`.

## Scope reviewed

- Checkpoint filesystem fault-injection seam and persistence tests.
- Console API contract, request/response schemas, and synthetic fixtures.
- ATLAS resource envelope, bounded test-mode schema and fixtures.
- Vitalistics research-record and Continuity record schemas and synthetic fixtures.
- Developer-agent task envelope, role registry cross-checks and independent acceptance checks.
- `package.json`, npm lockfile, package preflight and all three CI workflow install steps.

## Positive findings

1. **No live side-effect path was added.** New schemas and validators are structural/test contracts; they do not introduce a service listener, production dispatch, external write, paid inference or autonomous runtime.
2. **ATLAS defaults are restrictive.** The resource envelope permits only `simulation` and `test`, fixes physical hardware claims and network access to false, and fixes network egress to zero.
3. **Research fixtures are synthetic.** Vitalistics excludes private-personal subject classes; Continuity fixtures use synthetic system records and explicit limitations.
4. **Agent task permissions are bounded.** The semantic validator checks task tools against the assigned role allowlist, preserves role-level denied actions, and rejects implementer self-review/self-acceptance.
5. **Checkpoint failure tests preserve canonical data.** Injected partial-write and rename failures assert that the previous checkpoint remains byte-for-byte unchanged and temporary files are cleaned. An interrupted orphan temporary file is not treated as the canonical checkpoint.
6. **Dependency installation is reproducible.** All three workflows use `npm ci --ignore-scripts`; the package preflight checks the committed lockfile against the manifest.
7. **Dependency audit is clean.** Ajv was upgraded from 8.17.1 to 8.20.0 after the ReDoS advisory review. The hosted `npm audit` step reports zero vulnerabilities.

## Findings and residual risks

| Severity | Finding | Status |
|---|---|---|
| Medium, resolved | Ajv 8.17.1 matched GHSA-2g4f-4pwh-qvx6; upgrade to 8.20.0 and clean audit evidence recorded. | Resolved in reviewed baseline |
| Informational | GitHub Actions reports Node.js 20 deprecation warnings for some action runtimes; current workflows pass. | Open maintenance item |
| High architectural risk, not a code finding | Console has no verified production identity issuer, authoritative approval service, durable audit store or production dispatch. | Deliberately out of scope |
| High architectural risk, not a code finding | Checkpoint storage remains local single-writer JSON; no database-grade durability, cross-process locking, replication, backup protocol or power-loss guarantee. | Open qualification |
| High architectural risk, not a code finding | ATLAS schemas do not enforce resource budgets at runtime and do not provision physical compute. | Open implementation |
| High architectural risk, not a code finding | Developer-agent schemas do not launch agents, isolate workspaces or provide runtime permission enforcement. | Open implementation |
| Review gap | This is not an independent third-party security review or formal threat-model sign-off. | Open |

## Required follow-up

- Assign an independent security reviewer before merging security-sensitive implementation changes.
- Add checkpoint flush/close and platform-specific crash tests.
- Complete SF-001 persistence qualification, including backup/restore and concurrency.
- Implement runtime authorization and resource enforcement only after trusted identity, approval, audit and isolation requirements are satisfied.
- Review GitHub Actions runtime deprecation and update action versions in a separately tested change.
- Generate an SBOM and define dependency update/review cadence before a production release.

## Conclusion

The reviewed changes are suitable for continued repository-only development and hosted test validation. This review does not certify production readiness, production security, durable persistence, physical compute, clinical validity or autonomous agent safety. The PR remains draft and unmerged pending further work and human review.
