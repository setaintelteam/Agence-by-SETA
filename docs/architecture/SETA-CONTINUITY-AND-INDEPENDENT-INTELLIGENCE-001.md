# SETA Continuity and Independent Intelligence 001

- **Document ID:** SETA-CONTINUITY-ARCH-001
- **Version:** 0.1.0
- **Status:** Proposed architecture; not a deployment claim
- **Target:** January 2027 continuity beta
- **Repository branch:** research/human-canine-vitalistics-ark-online-001

## 1. Mission

Keep essential Agence by SETA and SETA services usable when public internet access, hosted model providers, cloud storage, or a single device is unavailable. The system must preserve local work, records, authorized communications, development capability, and a controlled path to reconnect.

This is a resilience and service-continuity program. It is not based on a prediction that a particular geopolitical event or internet shutdown will occur.

## 2. Outcomes and boundaries

### Required January beta outcomes

1. Agence can be served on a local network without a public internet route.
2. A locally installed PMA-compatible model/runtime can answer a bounded set of test prompts without a remote API.
3. Local arithmetic, deterministic validators, and available SETA runtimes remain usable.
4. A complete Git clone supports local browse, branch, commit, diff, log, and test operations.
5. Local documentation and an approved offline knowledge bundle are searchable.
6. Authorized local nodes can exchange messages and files on the local network.
7. Critical data can be backed up and restored with evidence.
8. External connectivity can be disabled without disabling Intramesh.
9. When a lawful upstream returns, an operator can reconnect through a controlled gateway.
10. Every capability is labelled implemented, tested, simulated, planned, or blocked.

### Explicit limitations

- A mesh network provides local connectivity; it does not create a route to the public internet without an upstream connection.
- Free public internet cannot be guaranteed. SETA may provide no-fee access only where a lawful, funded, sponsored, public, or voluntarily shared upstream exists.
- ChatGPT Enterprise hosted models do not run offline on SETA hardware. The OpenAI API also requires internet access and is metered under its applicable account terms.
- An offline local model is a separate model/runtime and may have lower capability than a hosted model.
- iPads may act as clients; full local model inference and Git hosting may require a suitable Mac/Linux computer or server.
- No physical network, radio, satellite, power, or hardware capability is considered deployed until installed and tested.

## 3. System identifiers

| ID | Name | Responsibility |
|---|---|---|
| ACI-001 | Agence Continuity Infrastructure | Local service composition and continuity control |
| PMA-001 | SETA Offline PMA | Local model inference, retrieval, arithmetic and bounded agents |
| INT-001 | Intramesh | Authorized local networking and services |
| EXT-001 | Extramesh | Controlled external connectivity and remote links |
| GIT-001 | Offline Git | Local clones, local Git service, patch and sync workflow |
| DAT-001 | Continuity Data | Local records, snapshots, backup and restore |
| COM-001 | Continuity Communications | Local messaging, notices and file exchange |
| CONNECT-001 | SETA Connect | Lawful access networks, gateways, monitoring and failover |
| CACHE-001 | Offline Knowledge Cache | Licensed/downloaded reference material and local indexes |
| PWR-001 | Power Continuity | Battery status, graceful shutdown and recovery |
| SEC-001 | Continuity Security | Identity, authorization, isolation, audit and update integrity |

These identifiers name proposed work packages; they do not imply implementation.

## 4. Logical architecture

### Local control plane

- Local identity and device registry.
- Role and capability policy.
- Service health and mode state.
- Local DNS/service discovery.
- Configuration and signed release metadata.
- Operator-visible audit history.

### Local data plane

- Agence Console and local application services.
- PMA local model runtime and retrieval index.
- SETA arithmetic and TRINE/TRIKA runtimes when installed.
- Git repositories and development toolchain.
- SF-001-compatible event journal and local records.
- COM-001 message/file queues.
- Offline knowledge bundle.

### External boundary

- One or more explicitly authorized internet uplinks.
- Server-side model/API gateway.
- Approved synchronization endpoints.
- Remote GitHub origin and pull-request workflow.
- External backup destination where approved.

Intramesh must remain useful with every external interface disabled. Extramesh must not have unrestricted access to internal systems.

## 5. Operating modes

| Mode | Description | External network |
|---|---|---|
| OFFLINE | Local services only; remote calls rejected | Disabled/unavailable |
| LOCAL-NETWORK | Intramesh services available to authorized peers | Not required |
| HYBRID | Local services plus explicitly approved remote services | Available |
| DEGRADED | Some local components unavailable; core records and recovery preserved | Optional |
| RECOVERY | Restore, validate, reconcile, then resume normal operation | Controlled |

Mode changes must be visible, logged, and deterministic. A remote adapter must never be silently substituted for a local adapter in OFFLINE mode.

## 6. PMA-001 requirements

- Adapter-neutral local model interface.
- Explicit LOCAL_MODEL, REMOTE_MODEL, FIXTURE, and UNAVAILABLE states.
- Offline model and tokenizer files stored locally with license, source, version, and cryptographic hash.
- Local retrieval over approved documents.
- Tool allowlist and filesystem/network sandboxing.
- No remote tool execution in OFFLINE mode.
- Resource limits, cancellation, task checkpoints, and visible failure states.
- Model output is not treated as verified fact without independent evidence.
- Test prompts and expected behaviors are versioned; benchmark claims require reproducible local runs.

## 7. GIT-001 requirements

- Full local clone of the canonical repository and required branches/tags.
- Local commits, branches, logs, diffs, merges, and tests.
- Optional Intramesh bare repository for authorized collaboration.
- Offline dependency cache/vendor strategy and pinned toolchain.
- Signed or otherwise attributable commits where feasible.
- No automatic push, PR creation, merge, or main-branch write.
- Reconnection uses fetch/compare/review before an explicitly approved push.
- Preserve existing repository constraints: use the designated research branch and existing draft PR #17; do not merge, write to main, or modify PR #15/#16.

## 8. INT-001 and EXT-001 security boundaries

- Unique node identity and least-privilege membership.
- Encrypted peer connections and authenticated service access.
- Default-deny inbound routing between external and internal zones.
- No public open proxy or unrestricted internet relay.
- Gateway allowlists, egress policy, rate limits, abuse handling, and operator kill switch.
- Signed software/model updates with provenance checks.
- Separate credentials for local services and remote providers.
- No secrets in source code, logs, task payloads, or model prompts.
- Offline recovery codes and break-glass access are controlled and audited.

## 9. DAT-001 and COM-001

- Append-only event journal for important state changes.
- Explicit event IDs, timestamps, actor, source, integrity hash, and sync status.
- Offline nodes may create local journals; reconciliation must preserve conflicts rather than silently overwrite.
- One designated authority for each shared critical record during a partition, or a documented conflict-resolution policy.
- Encrypted backups with tested restore.
- Local messaging and file transfer require authenticated participants, delivery state, retention policy, and export controls.

## 10. CONNECT-001 connectivity policy

SETA may connect through public Wi-Fi, community partnerships, sponsored broadband, cellular, satellite, or community-operated wireless only when access is authorized and provider terms are respected.

The system must not bypass passwords, captive portals, paid access, access controls, or service restrictions. It must not retransmit another party's connection without permission. A free-to-user service still has real operating costs; funding and capacity must be disclosed.

If all upstream routes fail, CONNECT-001 reports "public internet unavailable" while preserving local Intramesh services. It must never claim that mesh nodes alone provide global internet.

## 11. January delivery stages

- **Stage A — Jan 1:** documented architecture, offline mode contract, local Git procedure, and test harness.
- **Stage B — Jan 7:** one local host serves Agence/docs/Git on a private LAN; no internet required for the local workflow.
- **Stage C — Jan 15:** local PMA inference, local retrieval, and COM-001 prototype tested without internet.
- **Stage D — Jan 22:** backup/restore, node authorization, isolation, and controlled reconnect tests.
- **Stage E — Jan 31:** continuity beta evidence pack and open-gap register. Community connectivity prototype only if lawful upstream, hardware, site permission, and safety review are available.

Dates are targets, not evidence of completion.

## 12. Acceptance and release gates

A capability is "implemented" only when code/configuration exists. It is "tested" only when a reproducible test has passed. "Simulated" is not equivalent to live hardware or provider connectivity. Beta release requires all critical local tests to pass, known limitations to be published, backups to be restored successfully, and no unresolved critical security issue.

## 13. Decisions still required

- Host computer/server and supported OS.
- Local model candidate, license, memory/storage needs, and inference benchmark.
- Local Git server implementation and access method.
- Identity and certificate lifecycle.
- Message protocol and retention.
- Router/AP hardware and approved upstream options.
- Offline knowledge bundle sources and licenses.
- Backup media and recovery location.
- Power runtime target.
- Community access funding and site/operator agreements.

No purchase or paid service is authorized by this document.
