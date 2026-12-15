# Sprint 020 — Execution Log

## Baseline
- Stacked on the Sprint 019 provider-adapter conformance branch to preserve dependency order; PR #44 remains draft and unmerged.
- Posture: offline, TEST_ONLY, no new spending. No provider API or credentials used.

## Implemented in this initial block
- Added src/provider-adapter/resilience.mjs with stable error normalization, safe generic messages, conservative retry classification, and strict version compatibility checks.
- Unknown side-effect state defaults to effect_possible; automatic retry is blocked unless known_no_effect is explicit.
- Transient error retry classification requires guaranteed idempotency; rate-limit delay is explicit and capped at 300,000 ms. No automatic sleep or retry execution is implemented.
- Added versioned normalized-error schema and a synthetic rate-limit fixture.
- Added focused tests for error mapping, safe diagnostics, retry safety, retry budget, semver compatibility, schema validity and bounded delay.
- Added a focused GitHub Actions workflow and wired tests into npm run validate:all.
- Updated architecture documentation, documentation index and master checklist.

## Verification
The changes are committed to this branch, but no hosted workflow result has been observed for the current head. No local test pass is claimed. CI verification is an open acceptance gate.

## Boundaries and remaining work
- This is not a live provider adapter and does not call any provider.
- Retry classification does not execute retries, schedule timers, or prove provider-side idempotency.
- Side-effect certainty must come from a trusted adapter execution boundary; callers must not infer known_no_effect from a generic timeout.
- Further work: error-mapping precedence fixtures, deadline-aware retry policy, compatibility matrix fixtures, and exact-head CI.

## CI feedback and correction
- First focused run 49446817582 failed before executing tests because the dedicated workflow did not install the AJV packages required by the schema test.
- Updated the focused workflow to install the same pinned AJV and ajv-formats versions used by the parent provider-adapter workflow. This corrects the CI environment; the rerun result must still be observed before claiming success.

## Hosted verification evidence
- Focused Provider Adapter Resilience run 49446941081 passed on implementation head ebf8f330c2ef83e146d10a19769b36f83f4fcaf6.
- Provider Adapter Conformance run 49446940998 passed on the same head.
- Task Envelope Tests run 49446941054 passed on the same head.
- Registry and Authorization Tests run 49446940958 passed on the same head.
- The earlier focused run 49446817582 failed because AJV was absent from that workflow; the pinned-dependency correction was verified by run 49446941081.
- Documentation/checklist head 461a46bb34520b406d77619fea075e038d002baf was rechecked: Provider Adapter Resilience run 49447069380, Provider Adapter Conformance run 49447069381, Task Envelope Tests run 49447069373, and Registry and Authorization Tests run 49447069390 all completed successfully.


## Deadline- and cancellation-aware retry block
- Added classifyProviderRetryWithinDeadline to evaluate a retry against caller-supplied monotonic millisecond timestamps and a task deadline.
- A retry is denied when the deadline is invalid/expired, its delay is unavailable or consumes the remaining deadline, the attempt budget is exhausted, or side-effect absence/idempotency requirements are not met.
- Pending/requested/acknowledged cancellation blocks retry. Unsupported cancellation is not treated as evidence that cancellation occurred.
- The classifier is pure: it does not sleep, schedule, dispatch, or signal cancellation. The caller must supply a trustworthy clock/deadline and an explicit delay for backoff.
- Added focused positive and negative tests for deadline fit, deadline exhaustion, malformed timing, missing delay, cancellation states, unsupported cancellation, ambiguous side effects, attempt limits, and rate-limit delays.
- Exact-head hosted CI verification for this block is pending; no test pass is claimed yet.

- Hosted verification on deadline-aware implementation head `ad4c04b4b6ebe09508b8f37ab2691849fa602073`: Provider Adapter Resilience run 49448024269, Provider Adapter Conformance run 49448024178, Task Envelope Tests run 49448024205, and Registry and Authorization Tests run 49448024291 all completed successfully. This evidence applies to that exact head; the subsequent documentation evidence commit requires its own exact-head verification.

- Final documentation head `b2c70f5a414c2573aabdc3b42382bc8a54912fd5` also passed all four hosted checks: Provider Adapter Resilience 49448092795, Provider Adapter Conformance 49448092839, Task Envelope Tests 49448092784, and Registry and Authorization Tests 49448092741.
