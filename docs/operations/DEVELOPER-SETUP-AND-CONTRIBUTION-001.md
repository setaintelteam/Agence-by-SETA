# Agence by SETA — Developer Setup and Secure Contribution 001

**Status:** Initial contributor guide; clean-install qualification remains open.  
**Supported CI runtime:** Node.js 22, npm supplied by the Node.js distribution.  
**Execution posture:** local validation and TEST_ONLY development; no production credentials required.

## 1. Prerequisites

Required for the JavaScript repository:
- Git and access to the Agence by SETA repository.
- Node.js 22 (the CI workflows use Node.js 22).
- npm compatible with the installed Node.js.
- A supported editor.

Optional for the TRINE Haskell reference package:
- GHC 9.6.
- Cabal 3.10.
- Network access to resolve Haskell package dependencies.

Do not install cloud CLIs, provider SDKs, GPU drivers or production secrets merely to run the repository's local validation suite.

## 2. Initial checkout and dependencies

From a clean clone:

```sh
git clone https://github.com/setaintelteam/Agence-by-SETA.git
cd Agence-by-SETA
git switch -c work/<short-description>
node --version
npm --version
npm install --no-package-lock
```

The package manifest pins Ajv and Ajv Formats versions. `--no-package-lock` avoids generating a lockfile while the repository's genuine lockfile/clean-`npm ci` blocker remains unresolved. Do not fabricate or hand-edit package-lock metadata. If dependency installation fails because of registry/DNS/network access, record the exact error and environment; do not claim the suite ran.

The repository's CI currently performs a package-manifest preflight, installs pinned Ajv/Ajv Formats without a package lock, and runs the validation suite. The long-term clean-checkout target is a genuine reviewed lockfile and `npm ci`, not an undocumented local workaround.

## 3. Validation commands

Run the aggregate suite:

```sh
npm run validate:all
```

Useful focused commands:

```sh
npm test
npm run validate:schema
npm run validate:registry
npm run validate:sf-master-registry
npm run validate:sprint-018-fixtures
npm run validate:trine-trika
npm run validate:book-os
```

For the Haskell reference package, from the `trine/` directory:

```sh
cabal test all --test-show-details=direct
```

A command is evidence only when it was actually executed. Record the commit SHA, runtime/tool versions, exact command, exit status, and relevant output. Distinguish local results from hosted CI results. A schema-valid fixture does not prove runtime behavior, scientific correctness, durable persistence or authorization.

## 4. Repository contribution workflow

1. Inspect the current branch, working tree, open PRs and recent commits before starting.
2. Create a short-lived branch from the intended base. Do not reuse another sprint's branch without checking its PR and dependencies.
3. Make one bounded change with a clear acceptance condition.
4. Add or update positive and negative tests for behavior changes.
5. Update the relevant specification, documentation index and checklist in the same PR.
6. Run focused tests, then `npm run validate:all` where feasible.
7. Inspect hosted CI on the exact code/test commit. If only documentation changes after a verified commit, state that explicitly.
8. Open a draft PR with summary, test evidence, known limitations and security boundary.
9. Request review for schema, authorization, persistence, language semantics and execution-boundary changes.
10. Merge only after required review and CI; do not self-certify a high-risk boundary.

Never force-push over another contributor's work, delete branches or rewrite evidence history. If a branch changes concurrently, fetch the latest file/commit state and reconcile before editing.

## 5. Secrets and configuration

- Never commit API keys, access tokens, passwords, private certificates, signing keys, database URLs or personal data.
- Do not paste secrets into issues, pull requests, source comments, test fixtures or ChatGPT messages.
- Use environment variables or an approved secret manager for local development; keep local secret files out of version control.
- Use GitHub Actions secrets only for workflows that genuinely require them; current validation workflows should not need production secrets.
- Grant least privilege and short-lived credentials. Rotate/revoke exposed credentials at the authoritative provider.
- Do not print environment variables or request headers in diagnostic logs.
- Synthetic fixtures must be visibly marked and must not contain real member, health, financial or customer records.
- Never use a model-generated identity, role, grant or approval as trusted authorization evidence.

## 6. Safe Console and runtime posture

- The current Console is a local development slice with in-memory state and TEST_ONLY/simulation behavior.
- Do not expose the local development server to a public network or treat its routes as production APIs.
- Do not add provider credentials or enable live dispatch to make a demo appear complete.
- No identity issuer, durable database, queue provider, model provider, cloud GPU, hypervisor or production runtime is selected by this guide.
- A successful local or hosted test does not certify a sandbox, production authorization, durable SF-001 storage or hardware-backed vGPU.

## 7. Evidence and checklist updates

For each work item, record:
- source path(s) and schema/contract version;
- exact test command or workflow run URL;
- commit SHA that was actually tested;
- positive and negative cases;
- unverified assumptions and blocked tests;
- whether changes after the tested commit were docs-only or code/test changes.

Only close a checklist item when its acceptance condition is met. A new document or placeholder is not implementation evidence. Do not claim hours unless they are measured and attributable to a work block.

## 8. Known blockers

- Genuine npm lockfile and clean `npm ci` qualification remain open. Use no fabricated lockfile.
- Haskell GHC/Cabal build evidence must come from an actual successful toolchain run.
- Production Console identity, tenant authorization, audit, durable persistence and dispatch remain unimplemented.
- Distributed queue fairness, durable idempotency and hard execution isolation remain design/runtime work.
- SF-001 backend and physical vGPU provisioning remain unqualified.

## 9. Review checklist

- [ ] Change is scoped and based on current repository state.
- [ ] No secrets, personal data or unauthorized external dependencies are introduced.
- [ ] Contracts, schema, fixtures and tests agree.
- [ ] Negative authorization and resource-boundary behavior is covered where relevant.
- [ ] Tests and CI evidence refer to the exact implementation commit.
- [ ] Documentation and checklist are updated without overstating maturity.
- [ ] Rollback, migration and compatibility implications are described.
- [ ] Required reviewers approve before merge.
