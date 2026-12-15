# SETA Platform Security and Trust Plan 001

**Status:** L2 planning baseline; not an independent security audit or certification.  
**Revision:** 0.1.0-draft  
**Scope:** TRINE, TRIKA, LLMs, Agence, ATLAS, Console, SETA-VH/vGPU, SF-001, Book-OS, model/skill adapters and connected SETA systems.

## 1. Security objective

Make authority explicit, minimize access, isolate untrusted work, preserve reliable evidence, and fail closed when security evidence is missing or ambiguous.

The target is not an "unhackable" system. No platform can guarantee that. SETA should use defense in depth, independent verification, tested recovery, controlled exposure and documented residual risk.

## 2. Current security posture

The repository already includes:
- `docs/governance/THREAT-MODEL-001.md` — Agence task, identity, adapter, persistence and audit threats;
- `docs/governance/IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md` — principal, membership, policy and approval requirements;
- `console/SECURITY.md` — local-only Console and production release gate;
- `docs/governance/OPERATION-AND-CAPABILITY-REGISTRY-001.md` — capability registry proposal;
- `docs/architecture/PROVIDER-ADAPTER-CONTRACT-001.md` — provider adapter boundary;
- `specs/sf-001/SF-001-LEDGER-AND-PERSISTENCE-CONTRACT.md` — ledger invariants and persistence qualification;
- `docs/architecture/PROOF-VERIFIER-ADAPTER-001.md` — isolated verifier requirements.

These are useful design controls, not proof of a deployed identity service, signed policy service, sandbox, durable store, trusted GPU, or security-tested production runtime.

## 3. Protectable assets

1. Identity credentials, MFA/session state, signing keys and recovery material.
2. User, membership, tenant and organization metadata.
3. Task envelopes, plans, approvals, capability grants and policy versions.
4. Source code, compiler, language grammar, runtime and intermediate representation.
5. Model prompts, retrieved context, tool definitions, generated code and model credentials.
6. Datasets, papers, licensed materials, research artifacts and private records.
7. Virtual allocation records, provider capacity, device telemetry and usage/billing data.
8. SF-001 task, arithmetic, audit and accounting events.
9. Model/skill/adapter registries and supply-chain dependencies.
10. Backups, checkpoints, logs, diagnostics and incident reports.

## 4. Trust boundaries

| Boundary | Primary risk | Required control |
|---|---|---|
| User/device -> Console | stolen session, spoofed role, unsafe UI action | trusted identity, MFA for privileged actions, server-side authorization |
| Console -> service APIs | client bypass, mass assignment, CSRF/replay | scoped API authorization, strict schema, origin/session protections |
| Model -> Agence | prompt injection, fabricated instruction or privilege request | model output is untrusted; validate schema and re-authorize every proposed action |
| Retrieved content -> model | hostile instructions hidden in documents/code/data | provenance, content isolation, injection tests, no authority inherited from retrieved text |
| TRINE/TRIKA source -> compiler | malicious source or parser/compiler bug | bounded parser, type/effect checks, fuzzing and pinned compiler |
| Compiler/IR -> runtime | unsafe opcode, host import or resource exhaustion | signed/pinned runtime, opcode allowlist, bounded isolated execution |
| Runtime -> host | sandbox escape, secret access or filesystem/network escape | no ambient authority, per-job isolation, deny-by-default syscalls/capabilities, patching and escape tests |
| Tenant A -> Tenant B | identifier substitution, shared cache or memory leakage | storage and process isolation, authorization on every lookup, negative cross-tenant tests |
| Agence -> adapter | confused deputy and excess provider privileges | narrow delegated grants, operation allowlist, one provider credential boundary |
| vGPU scheduler -> compute provider | forged capacity, overcommit or false hardware claim | provider confirmation, inventory reconciliation, device/runtime attestation where available |
| Compute job -> GPU/driver | malicious kernels, device escape, shared-device leakage | provider isolation review, driver lifecycle, resource caps and security testing |
| Service -> SF-001 | mutation, duplicate events or tenant leakage | transaction semantics, append-only accepted events, idempotency and qualified recovery |
| Artifact/model registry -> runtime | poisoned package/model or compromised dependency | pin digest/revision, license review, signature/provenance and quarantine |
| Services -> logs/telemetry | secrets, personal data or research leakage | redaction, minimization, classification, strict retention and access |
| Backup -> recovery environment | backup theft or malicious restore | encryption, separation of duties, immutable/isolated copies, restore verification |

## 5. Expanded threat register

| ID | Threat scenario | Priority | Minimum controls and required proof |
|---|---|---|---|
| SP-01 | Forged, expired, wrong-issuer or revoked principal | Critical | independent token validation, authoritative membership, revocation and negative tests |
| SP-02 | Approval replay or changed task after approval | Critical | bind approval to canonical request/program digest, resource, mode, expiry and nonce; replay test |
| SP-03 | LLM prompt injection in retrieved book, source, model card or dataset | Critical | context/data separation, tool allowlists, no authority from retrieved text, injection regression suite |
| SP-04 | Model generates privileged tool call or unsafe code | Critical | typed proposal only; server-side authorization; type/effect checks; no direct shell; bounded sandbox |
| SP-05 | TRIKA `@sec` annotation is trusted without enforcement | Critical | compiler rejection plus runtime capability checks; test all annotation bypass cases |
| SP-06 | Sandbox or compiler escape to host | Critical | hostile-input fuzzing, isolated runtime, resource limits, patch process, independent security review |
| SP-07 | Cross-tenant data, memory, cache, artifact or GPU leakage | Critical | per-tenant access checks and isolation; negative tests and provider review |
| SP-08 | Malicious model, tool, skill, package or adapter update | High | pinned versions/digests, signed provenance, review, quarantine, rollback and dependency scanning |
| SP-09 | Secret leakage to model, logs, task payload or repository | Critical | secret manager, redaction, no secret-bearing prompts, scans and rotation procedure |
| SP-10 | vGPU overcommit, fake capacity, stale inventory or metering fraud | High | distinct simulated/provider/measured values, reconciled receipts, atomic reservation and audit |
| SP-11 | Driver/device/runtime vulnerability or noisy-neighbor/side-channel issue | High | provider security evidence, device isolation, dedicated capacity where justified, patch and incident controls |
| SP-12 | Replay, duplicate dispatch or ambiguous external write | High | durable idempotency, transaction/outbox pattern or equivalent, reconciliation before retry |
| SP-13 | SF-001 tampering, loss, corruption or unauthorized deletion | Critical | append-only accepted events, checksums/chaining, backup/restore, key separation and audit access |
| SP-14 | Unbounded workload, agent swarm or recursive task graph exhausts resources | High | quotas, fan-out/depth/deadline limits, budget ceiling, admission control and kill/cancel path |
| SP-15 | Data poisoning, model evaluation leakage or fabricated scientific provenance | High | dataset provenance, held-out splits, independent review, immutable run configuration |
| SP-16 | Research data or licensed material is exposed or misused | High | lawful-use review, classification, access/retention limits, license tracking and approval |
| SP-17 | Privileged operator account compromise | Critical | MFA, step-up auth, just-in-time role grants, separated duties, session revocation and audit |
| SP-18 | Backup/checkpoint restore reintroduces stale grants or malware | High | restore quarantine, policy revalidation, version pinning, malware checks and recovery drills |
| SP-19 | Arithmetic or precision bug changes ledger/resource balance | Critical | exact reference path, boundary/property tests, independent reconciliation and compensating events |
| SP-20 | UI or API claims simulation as live compute | High | explicit typed status, provenance display, language policy, tests and operator review |

Priority is a triage label, not a quantified risk score. Each threat must later receive a likelihood/impact assessment, owner, evidence status, residual risk, review date and treatment decision.

## 6. Required security architecture

### 6.1 Identity and authorization
- Select a trusted identity issuer only through an ADR and evidence review.
- Validate signature, issuer, audience, expiry, not-before and key rotation; check revocation/session state where supported.
- Resolve membership and tenant status from an authoritative source, not a caller-supplied ID or boolean.
- Use deny-by-default server-side policy evaluation on every operation and resource.
- Scope grants by principal, action, tenant/resource, environment, data class, quantity, rate, cost and expiry.
- Bind human approvals to the exact canonical task/program digest and recheck immediately before consequential execution.
- Separate platform administration, security administration, operator, developer, auditor and read-only roles.
- Require step-up authentication and dual review for identity changes, signing-key changes and production enablement.

### 6.2 TRIKA language enforcement
- A visibility annotation never grants authority.
- Static type/effect checking rejects forbidden effects and missing capabilities.
- Runtime capability tokens are scoped and non-transferable; they are checked at the host boundary.
- Memory ownership and lifetimes are checked statically where possible; runtime limits backstop compiler correctness.
- Untrusted code cannot import host networking, filesystems, credentials, process creation or arbitrary dynamic loading.
- Native/unsafe escape hatches are disabled by default and require separate explicit review.
- Compiler and runtime versions are pinned to the program and evidence record.

### 6.3 LLM and retrieval safety
- Model output is untrusted and non-authoritative.
- Retrieved content is data, not instruction. Keep source and instruction channels distinct.
- Models receive only the minimum context required for a task and approved for the provider/data class.
- Tool calls pass independent schema, authorization, scope, quota and approval checks.
- Restrict recursive agent delegation, tool count, output size, context size and runtime.
- Evaluate false acceptance of forbidden actions as a safety-critical metric.
- Preserve the model ID/revision, provider, prompt template, tool schema, relevant retrieval references and result digest.
- A provider fallback may not silently change privacy, residency, cost or data-retention policy.

### 6.4 vGPU and multi-tenant execution
- Separate control plane, job scheduler and execution nodes.
- Use per-job or appropriately strong per-tenant isolation; no shared writable host path by default.
- Validate compute requests against quota before reservation and again before execution.
- Never accept capacity or device labels from workload payloads as proof of provider inventory.
- Reconcile request, reservation, provider allocation, measured use and release.
- Limit GPU memory, process count, wall time, output, storage, network egress and checkpoint size.
- Treat device drivers, runtime images, kernels and compiled artifacts as supply-chain assets.
- Test cancellation and cleanup after process crash, provider timeout and user revocation.
- Require provider-specific evidence before making a physical vGPU or isolation claim.

### 6.5 SF-001 and evidence integrity
- Use append-only accepted events; corrections are compensating events, not silent rewrites.
- Make writes idempotent and tenant-scoped.
- Define canonical serialization and digest algorithm before signing or chaining events.
- Protect signing keys outside the database and rotate/revoke them under controlled procedure.
- Separate audit writers, reviewers and administrators.
- Qualify backup, restore, corruption detection, access isolation and retention/deletion behavior.
- Recompute derived balances and allocation counts from source events as a consistency check.

### 6.6 Supply chain and operations
- Pin dependencies, runtime images, compiler releases, models and adapter versions.
- Use lockfiles and reproducible build/test evidence.
- Scan dependencies, secrets and artifacts; review licenses and provenance.
- Protect CI permissions and release signing; separate build from release authority.
- Maintain security patch policy, vulnerability triage and a rollback mechanism.
- Monitor authentication anomalies, policy denials, cross-tenant access attempts, queue exhaustion, repeated retries, GPU/provider drift and audit failures.
- Maintain incident runbooks for key compromise, tenant data exposure, sandbox escape, model/provider compromise, data corruption and cost runaway.

## 7. Security gates

| Gate | Required before | Exit evidence |
|---|---|---|
| G0 — Design review | Any implementation that crosses a trust boundary | Data-flow diagram, threats, owner, assumptions and open decisions |
| G1 — Local hostile-input tests | Parser, compiler, adapter or runtime preview | Negative tests, fuzz/property coverage and resource bounds |
| G2 — Multi-tenant security | Shared service or hosted test | Authentication, tenant isolation, revocation and abuse tests |
| G3 — Durable state | Any claim of task/audit durability | SF-001 qualification, backup/restore and corruption evidence |
| G4 — Provider compute | External CPU/GPU allocation | Provider identity, allocation reconciliation, isolation and cost controls |
| G5 — Public/production release | Public endpoint or consequential action | Independent security review, monitoring, incident response, rollback and explicit approval |

A later gate cannot be inferred from an earlier one. Passing schema validation does not prove authentication; passing unit tests does not prove sandbox isolation; an allocation API response does not prove physical execution.

## 8. Immediate blocker list

Do not enable multi-tenant live execution until all applicable items are resolved:

- [ ] Trusted identity issuer, membership source, session revocation and MFA.
- [ ] Server-side capability evaluation with approved registry semantics.
- [ ] Exact-digest approval and revocation enforcement.
- [ ] TRIKA static and runtime capability enforcement.
- [ ] Isolated execution substrate with independently reviewed escape resistance.
- [ ] Resource quotas, concurrency controls, deadline and cancellation enforcement.
- [ ] Durable idempotency and reconciliation for ambiguous outcomes.
- [ ] Qualified SF-001 backend and tested recovery.
- [ ] Secret manager, rotation and redaction.
- [ ] Provider-specific compute isolation and hardware evidence, if hardware is used.
- [ ] Security monitoring, incident response, patching and rollback.
- [ ] Independent review and explicit risk acceptance by authorized owner.

## 9. Verification backlog

- [ ] Identity token/issuer/audience/expiry/revocation tests.
- [ ] Scope substitution, approval replay and approval revocation race tests.
- [ ] TRIKA annotation and effect bypass tests.
- [ ] Compiler/parser fuzzing and malformed IR rejection.
- [ ] Runtime no-network/no-filesystem/no-process tests.
- [ ] CPU, memory, stack, output, wall-time and fan-out exhaustion tests.
- [ ] Cross-tenant API, storage, cache and artifact denial tests.
- [ ] GPU/device isolation and noisy-neighbor/provider qualification.
- [ ] Prompt injection, retrieval poisoning, tool-call escalation and data exfiltration tests.
- [ ] Secret scanning and redaction tests.
- [ ] Concurrent idempotency, provider timeout and reconciliation tests.
- [ ] SF-001 corruption, backup, restore and retention tests.
- [ ] Supply-chain, dependency, model and artifact provenance checks.
- [ ] Incident response tabletop and recovery drill.

## 10. Risk acceptance and governance

No risk is accepted by this plan. A risk record requires an accountable owner, asset, threat, likelihood, impact, existing controls, evidence, residual risk, treatment, expiry/review date and authorized acceptance. Critical residual risks cannot be waived by a model or by a successful demonstration.

## 11. Status statement

This document adds platform-wide planning scope to the existing Agence threat model. It does not certify the security of the repository, an LLM, a TRINE/TRIKA compiler, ATLAS, Console, SETA-VH, SF-001, any cloud provider or any physical device. Its maturity is L2 until controls are implemented, tested and independently reviewed.
