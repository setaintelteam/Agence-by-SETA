# Sprint 027 — SAvGPU Verification and Benchmark Qualification

## Objective
Make Sprint 026 independently verifiable in GitHub Actions without adding dependencies or claiming results before the workflow runs.

## Changes
- Add a Node.js 20 GitHub Actions workflow scoped to the FRAS training source, tests, benchmark and specifications.
- Run the dedicated deterministic regression suite.
- Run a small bounded microbenchmark as diagnostic output.
- Preserve the direct CPU baseline and disclose that both paths execute on CPU.

## Acceptance
- Workflow YAML is committed to the existing branch.
- Workflow uses read-only repository permissions and no third-party runtime service.
- Regression tests execute before the benchmark.
- Benchmark output records runtime, platform, architecture, workload, median timings and loss.
- A successful CI run is required before marking tests as passed. A benchmark is diagnostic, not a performance qualification.

## Limits
This workflow validates a small synthetic linear-regression prototype only. It does not train an LLM, establish semantic reasoning, establish token-free natural language processing, or demonstrate physical GPU acceleration. No new spending or deployment is required.
