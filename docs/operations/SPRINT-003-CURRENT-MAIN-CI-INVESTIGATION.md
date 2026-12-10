# Sprint 003 — Current-Main CI Investigation

**Branch:** `sprint-003/current-main-ci-investigation`  
**Base:** `main` at `04e5b09bda32f00626f45203151983bbc8cdd43b`  
**Scope:** CI trigger investigation only; no runtime or production changes.

## Findings

1. The current-main Task Envelope workflow is present at `.github/workflows/task-envelope-tests.yml`.
2. The workflow was updated to include all active branches in its push filter and to watch workflow files and the package lockfile in pull-request paths.
3. Commit `2d181c815854a3c0ca10adfb8d230638e14d74f9` was committed to this branch.
4. GitHub's commit-workflow-runs query returned no workflow runs for that commit. Combined status returned no status checks. This means no hosted execution evidence is available yet; it is not a test pass or a test failure.
5. A prior separate branch's workflow-associated run IDs continued to resolve to workflow ID `447797433` (`BuildFailed`, deleted) and returned `startup_failure` with zero jobs. Do not attribute those runs to the active Task Envelope workflow.
6. The earlier `sprint-003/ci-trigger-repair` branch has since diverged from current main (6 commits ahead / 8 behind at the latest comparison). Do not merge or replay it as a unit.

## Immediate next diagnostic

- In the GitHub repository UI, inspect Actions settings and the workflow list for whether Actions are enabled and whether `Task Envelope Tests` is registered under its current path.
- Check repository/org policy restrictions on GitHub Actions and workflow permissions.
- If the workflow appears but no push run is created, use the workflow's own **Run workflow** control on the branch after confirming manual dispatch is enabled.
- If the workflow is absent or disabled, restore/enable it through repository settings or an authorized maintainer. Connector run queries alone cannot repair GitHub's workflow registration.

## Engineering gates after CI is available

- Obtain one successful hosted run of `npm run validate:schema`, `npm run validate:registry`, and `npm test` on Node 22.
- Then reconcile the old native-core draft path-by-path against current main.
- Port only missing code onto a new branch based on current main.
- Keep console.seta local-only, ephemeral-memory, TEST_ONLY, and external-dispatch-disabled until independent security and persistence reviews pass.

## Guardrails

No live execution, Make activation, service provisioning, physical GPU allocation, identity-provider activation, or production persistence claims are authorized by this work. TRINE and TRIKA remain separately specified; JavaScript reference arithmetic is not a TRINE compiler or TAM runtime.
