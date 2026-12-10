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

## 2026-12-10 — Implementation increment 3: adapter contract

### Added
- `schemas/adapters/adapter-contract-1.0.0.schema.json` — versioned descriptor, invocation, and result schema definitions.
- `src/adapters/contract.mjs` — strict executable validators for descriptor, invocation, and result shapes.
- `tests/adapters/contract.test.mjs` — valid/invalid modes, timeout bounds, required error shapes, cancellation status, side-effect claim restrictions, strict fields, and checked-in fixture coverage.
- `examples/adapters/` — positive and negative descriptor/invocation fixtures plus success and timeout result fixtures.
- `docs/operations/SPRINT-004-ADAPTER-CONTRACT.md` — runtime semantics and limitations.
- `src/agence/index.mjs` exports the validators; dispatcher tests also cover a handler failure result.

### Commits
- Validator: `bd2b5639e6969893b41b490b0d7f8d32258373eb`
- JSON Schema: `cbd50daa5cf4db0729b3f1fbcfcc644a37f46eb1`
- Initial tests: `e0ddbd48cc66db555cd39bcf05d42fe13d48fd64`
- Descriptor fixtures: `a98d72d380f6c50ceb38c827126caaa707c761d1`, `1c9094ac4e3f92ce40d59d5b9f4218964d9f10dd`
- Strict validator/schema alignment: `5a8bc9dc77d8edb591cb8f3bc9d61178a352e635`
- Validator exports: `22a3b13d84af8c8a230340c25d52dd2f7c5c38a5`
- Invocation/result fixtures: `25133bf23bad6312ab29d78d535dd2f3722815f5`, `711a0f57836d39539a43bc0209c5796e578c8c0f`, `24cbd379ee0275adad36fa18a85e397bb4870c43`, `5c5b3b5340d98791da8eba942ba71180b2304349`
- Fixture and strict-field tests: `f70332d19daa2b353e79cc2594d2d0c33fdf8d41`
- Contract documentation: `1b1ced0bf2ec50e362253c3f2dda60e36ca140df`
- Dispatcher handler-failure test: `0c7f1ccbe627ab00f37ee91ef25edcd5292452b0`

### Verification state
- Adapter contract code, schema, fixtures, and tests are committed.
- **No test pass is claimed.** Attempted a clean shallow clone to run `npm test`, but this execution environment could not resolve `github.com`; the repository could not be downloaded for local execution.
- Hosted GitHub Actions remains in the previously recorded `startup_failure` / deleted-workflow state.
- Timeout and cancellation are declared contract semantics only. This increment does not implement hard interruption, sandboxing, or dispatcher-enforced timeout behavior.

### Next actions
1. Restore CI and obtain clean Node.js 20+ test evidence.
2. Integrate descriptor validation into adapter registration and define invocation/result normalization in the dispatcher.
3. Decide and test cooperative cancellation and timeout behavior without claiming hard interruption of arbitrary JavaScript.
4. Continue S4-04 audit-event schema and redaction rules.

## 2026-12-10 — Implementation increment 4: dispatcher contract integration

### Changed
- Adapter registration now requires a valid versioned 1.0.0 descriptor; legacy unversioned registrations are rejected.
- Adapter policy and capability evaluation now read required capabilities and supported modes from the validated immutable descriptor.
- The dispatcher passes a frozen, normalized invocation containing contract version, task/adapter IDs, idempotency key, test/simulation mode, frozen payload, and declared deadline.
- Handler output and errors are normalized into versioned result records and checked by the result validator before being returned.
- Adapter listing now exposes the descriptor's stable metadata.
- Dispatcher tests now cover invalid/legacy descriptors, normalized invocation immutability, deadline shape, and normalized result metadata.

### Commit
- Dispatcher integration: `e4ac5f059f0a8f4d43a72efa6e4a1062474c4794`
- Dispatcher tests: `e31514291f4badf51c37f0ed32075ddc25a25d8d`
- Wall-clock-independent deadline assertion: `387017deb6757ad02a2a0f9f546a3d39f286d69f`

### Runtime limits
- The dispatcher currently creates a deadline timestamp but does not enforce a timer or abort a running handler. `timeout_ms` is not yet an execution guarantee.
- Cooperative cancellation is not yet wired to an AbortSignal.
- Adapter handlers remain trusted in-process JavaScript and are not sandboxed.
- No external side-effect proof is provided; normalized results use `side_effects: "not_claimed"`.
- Test execution remains pending; this commit is not evidence of a passing test suite.

### Next actions
1. Add a cooperative AbortSignal and bounded execution behavior, documenting that arbitrary JavaScript cannot be forcibly stopped.
2. Extend lifecycle states to represent timeout/cancellation correctly and test race conditions.
3. Run the complete test suite after CI is restored.
4. Continue S4-04 audit-event schema and redaction requirements.

## 2026-12-10 — Implementation increment 5: cooperative timeout and cancellation

### Changed
- Added terminal `TIMED_OUT` lifecycle state reachable from `RUNNING`.
- Dispatcher passes a runtime-only `AbortSignal` to adapter handlers.
- Declared adapter timeout is enforced as a bounded wait. On expiry, the dispatcher aborts the signal and returns a normalized `TIMED_OUT` result.
- `dispatch` accepts an optional caller AbortSignal. Cancellation aborts the adapter signal and returns `CANCELLED`; an already-aborted signal prevents handler start.
- Timeout/cancellation outcomes are resolved before notifying abort listeners to avoid a completion race incorrectly winning the dispatcher result.
- Added tests for timeout, caller cancellation, pre-cancelled requests, and the terminal lifecycle transition.

### Commits
- TIMED_OUT lifecycle: `6bf03c5d12d8c4af6550cffcb4df5aada5d6570c`
- Cooperative timeout/cancellation: `a5ebae0f17f519a6ee55032dfc154f3874e2c5ed`
- Timeout/cancellation tests: `8d153009f16858b0edea4f052954d99b59007759`
- TIMED_OUT lifecycle test: `bead4e7fd755efe6e6b74d1ab359e39a3e0b578f`
- Race-order hardening: `5ca8eac32568156616c4bb5b8df5b99074539ba3`

### Runtime limits
- Timeout and cancellation are cooperative. The dispatcher returns without waiting for a non-cooperative handler, but that handler may continue running in-process after the result is returned.
- This is not a sandbox, worker/process kill, or guarantee that an adapter has no external side effects.
- Idempotency remains process-local.
- Test execution remains unverified; no passing suite is claimed.

### Next actions
1. Begin S4-04 audit-event schema, provenance fields, and redaction requirements.
2. Restore CI and run the full test suite in a clean Node.js 20+ checkout.

## 2026-12-10 — Implementation increment 6: audit-event contract and redaction

### Added
- `src/audit/event.mjs` — strict allowlist validator and frozen event constructor.
- `schemas/audit/audit-event-1.0.0.schema.json` — versioned JSON Schema.
- `tests/audit/event.test.mjs` — minimal/full event validation, strict sensitive-field rejection, pseudonymous actor references, policy decisions, fingerprints, and timestamp/event-type cases.
- `examples/audit/` — valid event fixture and invalid sensitive-field fixture.
- `docs/operations/SPRINT-004-AUDIT-EVENT.md` — provenance, minimization, redaction, and storage limitations.
- Public exports added to `src/agence/index.mjs`.

### Commits
- Audit validator/constructor: `645ad4ce89b4edfbe1c836642b32cb9ed14c7fa3`
- Audit JSON Schema: `26c11ea449a967de10d26a7c817be53eabcd7167`
- Audit tests: `e6344c0d0a895e9115b449c9b08cd173ca87de59`
- Valid fixture: `8240de59802c0b8fbfa46cddde583b5226ddb47c`
- Negative sensitive-field fixture: `d0c6b3b7ddc05d832e12dd892c78f9c4d480b40c`
- Public exports: `171292eacac2d4e61bb8f4e5256bd56241686a74`
- Audit contract documentation: `061f5fee0569da94ba95f2a21e7d04b01a41b3fe`

### Boundaries
- Events are metadata-only and allowlisted; raw credentials, tokens, task payloads, adapter outputs, free-text messages, names/emails, raw approval content, and raw idempotency keys are prohibited.
- The event constructor validates/freezes in memory only. No durable store, append-only guarantee, cryptographic signature, tamper-evidence, retention policy, or dispatcher event emission is implemented.
- Automated test execution remains unverified; no passing test suite is claimed.

### CI check after increment 6
- Push run for audit-contract commit `48219be7374294265d51d10d824c8353a24504c0`: GitHub Actions run `48455486534` completed with `startup_failure`; no successful test job evidence is available.

- Fixture conformance coverage and strict RFC3339 timestamp validation were added after the initial audit-contract commits.
- Additional commits: fixture test `6233ee239115cbc548bc1fbd80bb651b16439607`; strict timestamp validator `a6a8bf85b53a3a87816dff18e84c3c4634a85e3f`; strict timestamp tests `0cf4cb3d12889c04f9a961836fa6a1117bc3be4b`; regex escaping correction `6d0bd8f316f244a441c485cb7709557951365ef0`.

- Latest push check for commit `6d0bd8f316f244a441c485cb7709557951365ef0`: GitHub Actions run `48455599356` completed with `startup_failure`; test jobs still did not start.


## 2026-12-09 — S4-05 increment 1: CI workflow registration

### Added
- `.github/workflows/sprint-004-ci.yml` — Node.js 20 and 22 matrix running the repository's `npm test` command on Sprint 004 branch pushes and pull requests targeting `sprint-003/native-agence-core-v2`.
- Workflow was committed to the Sprint 004 branch (`c17ec3dfc98bffda23a9bdb1c4ff8d5ae602d31e`) and registered on the repository default branch so GitHub Actions can discover and enable it (`ecbb879087812e7e6e4bd1733ae605adc5775993`).

### Verification state
- The branch workflow file was read back successfully.
- The first branch-push query returned no workflow run; the workflow had not yet been registered on the default branch at that point.
- A subsequent branch commit is being used to test whether registration enables the push trigger.
- No test pass is claimed until a hosted run reports successful jobs.
- No package lockfile is present on the Sprint 004 branch; this workflow therefore runs `npm test` directly and does not use `npm ci`.


### Workflow registration check
- The former workflow ID `447797433` is confirmed `deleted` (GitHub reports its path as `BuildFailed`).
- The replacement workflow `Sprint 004 CI` is confirmed `active` with workflow ID `447894467`.
- The workflow is registered on `main` and present on the Sprint 004 branch.
- GitHub's commit-scoped push-run query returned no run for the latest documentation commit `c2ce79ea2bd106fdca7092fa13641bad16e9108d`; combined commit status also contains no checks. Therefore workflow activation is confirmed, but a hosted job has not yet been observed.
- Next verification step: confirm repository Actions policy permits branch push runs or trigger the workflow manually from GitHub Actions. Do not mark CI passed until the Node.js 20 and 22 jobs complete successfully.
