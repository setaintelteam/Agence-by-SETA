# Sprint 039 — Beta Integration Readiness Ledger & Release Gates

**Tracking:** [Issue #97](https://github.com/setaintelteam/Agence-by-SETA/issues/97)  
**Branch:** `sprint-039/beta-integration-readiness-ledger`  
**Parent candidate:** Sprint 038 ATLAS service PR #96, exact head `27772d19c347e2712b4fbd599eafda2c5991f2cc`  
**Status:** Documentation and integration governance sprint; no merge or release.

## Mission

Create a source-linked, exact-SHA integration ledger for the current Agence beta stack. Reconcile the operator workbench, Console safe projections, and ATLAS project service without merging sibling PRs or describing an untested combination as a release candidate.

## Repository state observed at sprint start

- Main branch observed at `80dfe9b8ca4a42ce821687c9870b0a3c40a0aa00`.
- PR #87 — WEB-002 unified web platform: branch `feat/agence-platform-expansion-002`, SHA `121a9bda4a42b628f377202404c36ff0a33c01d9`, based on main SHA `65f57283bc971ec5351598f7cc3ded2e404a7b6b`.
- PR #90 — Sprint 036 integrated task audit trail: `bf17ecc3ca746660cf56fca7c863c77f746c609a`, based on PR #87.
- PR #92 — Sprint 037 operator workbench: `c730af576e47c74515441a7ca6bd218a4b5945ec`, based on PR #90.
- PR #93 — Sprint 038 safe task projections and refresh: `3cb9d735eba61af76835a4162ec0af3eec0bc984`, based on PR #92.
- PR #96 — Sprint 038 ATLAS project service: `27772d19c347e2712b4fbd599eafda2c5991f2cc`, based on PR #92.
- PRs #93 and #96 are sibling branches. Neither contains the other's changes by virtue of sharing a parent.
- PR #89 (WEB-003 platform/ATLAS foundation) is another child of PR #87 and must be reconciled with the newer ATLAS service work.
- PR #95 and older checkpoint/console sprint PRs form a separate older branch chain. They are not presumed integrated into the WEB-002/Console/ATLAS chain.
- PR #84 is a separate unified web app shell branch from main. Its relationship to WEB-002 requires explicit comparison before integration.

## Verified exact-head evidence at Sprint 039 preparation

| PR | Exact head | Evidence |
|---|---|---|
| #92 Sprint 037 | `c730af576e47c74515441a7ca6bd218a4b5945ec` | Web platform Node 20/22 passed in #49957638934; Task Envelope passed #49957638929; Registry/Authorization passed #49957639069. |
| #93 Sprint 038 | `3cb9d735eba61af76835a4162ec0af3eec0bc984` | Web platform PR checks passed #49958089318; push checks passed #49958086688; Task Envelope passed #49958089331. |
| #96 Sprint 038 | `27772d19c347e2712b4fbd599eafda2c5991f2cc` | Web platform PR checks passed #49958508453; Registry/Authorization passed #49958508340; Task Envelope passed #49958508334. |

These checks qualify each listed branch individually. They do not qualify a combined merge result, main, a release artifact, or browser acceptance.

## Dependency and reconciliation graph

```text
main (observed 80dfe9b8...)
└── PR #87 WEB-002 unified web platform (based on 65f57283...)
    ├── PR #89 WEB-003 platform / ATLAS foundation
    └── PR #90 Sprint 036 task audit trail
        └── PR #92 Sprint 037 operator workbench
            ├── PR #93 Sprint 038 safe projections / refresh
            └── PR #96 Sprint 038 ATLAS project service

Separate older chain:
PR #81 Sprint 033 integration
└── PR #83 Sprint 034 integrated beta
    └── PR #86 Sprint 035 Console API hardening
        └── PR #95 Sprint 036 operator journey

Other independent work:
PR #84 unified web app shell; checkpoint, VERA, research and other feature branches.
```

This is the observed pull-request base relationship, not a statement that any branch has been merged into main.

## Work packages

1. Record exact branch/PR dependency graph and sibling relationships.
2. Maintain per-PR exact-SHA workflow evidence, including pending or missing checks.
3. Define safe integration order and mandatory revalidation after every merge or rebase.
4. Define a release-candidate freeze manifest with SHA, Node versions, lockfile, validation commands, workflow IDs, fixture class, known limitations and reviewer sign-off.
5. Define manual iPad/Safari visual, keyboard, screen-reader and operator acceptance.
6. Define no-go gates for authentication, tenant isolation, durable persistence, SF-001, external dispatch, secrets, hosted deployment and rollback.
7. Document reconciliation of WEB-002/WEB-003, the Sprint 036–038 stack, the separate checkpoint chain and the standalone shell branch.

## Safe integration order

1. Compare PR #87's base SHA with current main; resolve main drift before accepting the stack.
2. Review PR #89 against PR #87 and the newer PR #96 ATLAS service. Identify duplicate or overlapping ATLAS responsibilities; choose one canonical implementation path after code review.
3. Review PR #90, then PR #92 in dependency order.
4. Review sibling PRs #93 and #96 independently. If both are retained, integrate one, rerun full validation, then integrate the other and rerun full validation on the resulting combined SHA. Do not use their separate green checks as evidence for the combination.
5. Compare PR #84 with the unified WEB-002 shell and document whether it is superseded, complementary or conflicting before any disposition.
6. Reconcile PR #95 and the older checkpoint branch chain separately; cherry-pick or port only after explicit diff review and exact-SHA validation.
7. After any integration, run clean install, focused web checks, full repository tests and all registry/authorization/task envelope suites on the exact resulting SHA.
8. Conduct manual iPad/Safari acceptance before calling the result a beta release candidate.

No merge is performed by this sprint.

## Release-candidate freeze manifest

A future candidate must record:
- immutable candidate commit SHA and branch/tag identity;
- exact base/main SHA and dependency chain;
- Node.js supported versions and lockfile hash;
- clean-install and validation commands with exit status;
- exact GitHub Actions run IDs tied to the candidate SHA;
- test count and any skipped tests;
- synthetic versus real data classification;
- known limitations and unresolved defects;
- manual browser/accessibility checklist results;
- security, identity, tenant and persistence review outcomes;
- named human approver and approval timestamp;
- rollback procedure and artifact provenance.

No release manifest may say "production ready" merely because CI is green.

## Manual iPad/Safari acceptance

- [ ] App loads at supported viewport widths without horizontal overflow.
- [ ] Navigation, workspace switching, task filtering and audit pagination work with touch.
- [ ] Keyboard focus order is visible and logical with an external keyboard.
- [ ] VoiceOver labels, headings, status announcements and control names are meaningful.
- [ ] Loading, empty, error, stale-data and refresh-failure states are understandable.
- [ ] Task and audit projections expose only approved metadata; no envelope, credential, authorization object or idempotency secret is rendered.
- [ ] ATLAS project list/detail remains read-only and accurately labels ephemeral storage.
- [ ] No hidden action can dispatch, execute, mutate or deploy a task/project.

## No-go gates

The following remain blockers to production or public hosted release:
- no verified production authentication, authorization or tenant isolation;
- task, audit and ATLAS registries remain process-local and ephemeral;
- no qualified durable SF-001 implementation or recovery/backup/restore proof;
- no approved external dispatch or worker execution;
- no production secrets management or hosted threat-model review;
- no production deployment, observability, incident response or rollback evidence;
- manual iPad/Safari review is outstanding.

## Cost and safety

$0 new spend. Synthetic/local data only. No deployment, release, tag, merge, history rewrite, force-push, automatic branch deletion or production activation.
