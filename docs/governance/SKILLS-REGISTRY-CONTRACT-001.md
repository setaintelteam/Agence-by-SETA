# Agence Skills Registry Contract 001

**Status:** L2 design contract; no universal skill inventory or executable skill runner is claimed.  
**Priority:** Sprint 004 S4-E.

## Purpose

Represent skills as versioned, reviewable capability packages. Discovery is open-world: the registry can grow continuously, but it must never claim to contain every skill that exists.

## Required skill record

- stable skill ID and semantic version;
- title, purpose and supported task categories;
- source repository/package and immutable revision;
- author/publisher attribution;
- license identifier and review status;
- input and output schema references;
- requested capabilities and resource scopes;
- network egress destinations and data classes requested;
- side-effect classification;
- runtime and dependency requirements;
- sandbox profile and resource limits;
- test suite, results and evaluation timestamp;
- security review status and reviewer evidence;
- provenance digest/signature references;
- lifecycle state: discovered, quarantined, review_required, tested, approved, suspended or retired.

## Trust lifecycle

1. Discover metadata from an approved source.
2. Quarantine the package; do not execute it.
3. Normalize metadata and pin an immutable revision.
4. Review license, provenance, dependencies and requested permissions.
5. Scan and inspect package contents.
6. Run static checks and isolated adversarial tests.
7. Approve only a narrow capability profile.
8. Execute only inside a runtime-enforced sandbox.
9. Monitor, revoke or retire on new risk evidence.

## Non-negotiable rules

- Skill instructions and package content are untrusted.
- A skill cannot grant itself permissions or modify the policy engine.
- Deny undeclared capabilities and undeclared network egress.
- No host filesystem, secret store or unrestricted network access by default.
- Enforce CPU, memory, time, output and concurrency quotas.
- Require human approval for consequential external side effects.
- Pin dependencies and verify package integrity before execution.
- Record exact skill version, source revision, policy decision and runtime profile.
- Treat model-generated skills as untrusted submissions.

## Minimum adversarial tests

- prompt injection inside README or skill metadata;
- hidden instruction in sample data;
- undeclared network access;
- path traversal and secret-file access;
- dependency confusion and version substitution;
- oversized input/output and resource exhaustion;
- forged provenance and digest mismatch;
- capability escalation attempts;
- unsafe retry after ambiguous side effect;
- data exfiltration through logs or model responses.

## Registry quality measures

Track discovered, quarantined, reviewed, tested, approved, suspended and retired counts separately. Track license coverage, provenance coverage, test coverage and review age. These are registry metrics, not proof of universal completeness or safety.
