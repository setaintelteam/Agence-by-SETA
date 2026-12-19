# AAPCO Continuity Communications & Offline Information Network 006

**Document ID:** AAPCO-CCOIN-006  
**Version:** 1.0 draft  
**Status:** Proposed architecture and operating guidance  
**Principle:** Preserve. Protect. Continue.

## 1. Purpose

Define how AAPCO and Agence by SETA may preserve access to useful, verified information when internet service, cloud platforms, or ordinary communications are degraded or unavailable.

The design is layered:
1. Offline information stored on an individual device.
2. A private local network (Intramesh) for authorized nearby devices.
3. Optional synchronization between approved local nodes.
4. Optional, authorized internet connectivity through SETA Connect or another permitted upstream.
5. Controlled reconnection and reconciliation when services return.

A local network can preserve access to locally hosted material; it cannot create an internet connection where no authorized upstream exists. This specification does not establish an emergency communications service and must not be represented as a substitute for official alerts, emergency calling, public safety radio, or carrier service.

## 2. Design principles

- **Offline by default for essential reference material:** core documents should remain readable without cloud access.
- **Local-first, not internet-free by assertion:** clearly distinguish local access from public internet access.
- **Source transparency:** every published item should identify its origin and verification state.
- **Least privilege:** devices and users receive only the access needed for their role.
- **Explicit synchronization:** transfers are deliberate, logged, and conflict-aware.
- **Privacy by design:** avoid collecting or broadcasting personal information.
- **Graceful degradation:** when a layer fails, continue only the capabilities that remain available and clearly label unavailable services.
- **Standards and lawful operation:** use permitted frequencies, authorized networks, provider-approved access, and applicable rules.
- **Human review:** no automated system should invent emergency instructions or silently convert unverified reports into authoritative notices.

## 3. Network and information layers

### Layer A — Personal offline library

Each participating device may hold a curated set of public and approved reference materials:
- AAPCO and SETA continuity documents.
- Household contact and preparedness sheets maintained privately by their owner.
- Publicly available local government and emergency-management information.
- Offline maps from legitimate providers, with download date and coverage area.
- Device and software recovery instructions.
- Approved public-service directories.

The library should include a manifest with title, publisher/source, version or publication date, retrieval date, geographic scope, expiry/review date, language, and file digest. Do not include private household records in a shared community pack.

### Layer B — Intramesh local network

Intramesh is a private local-area network for approved devices and services. A local server may provide read-only access to the approved information library, local documentation, and other explicitly enabled applications.

Requirements:
- Separate administration, private storage, contributor, and guest/community network zones.
- Authenticate administrative access; do not expose management interfaces to guest devices.
- Use client isolation for guest access where supported.
- Use encrypted connections for authenticated services.
- Provide a clear local-only status page that does not imply internet access.
- Provide an operator-controlled disable mechanism.
- Keep a device and service inventory, configuration backup, and recovery procedure.

A local network is not automatically trusted. A compromised or unknown device must not gain access to private repositories, credentials, or administrative services.

### Layer C — Authorized synchronization

Synchronization may occur between approved nodes over a trusted local connection or an authorized internet route.

Before transfer:
1. Identify the source and destination nodes.
2. Authenticate both endpoints.
3. Confirm the intended dataset and access scope.
4. Check available storage and compatibility.
5. Verify the source manifest and file digests.
6. Record the transfer request and result.

After transfer:
1. Verify received file digests.
2. Preserve the prior version where a replacement is proposed.
3. Detect conflicts; do not silently overwrite.
4. Record success, partial completion, or failure.
5. Require review before publishing changed information to other users.

Synchronization should be paused when identity, integrity, authorization, or destination state cannot be verified.

### Layer D — Optional upstream connectivity

Where available, a node may use public, sponsored, partner-provided, cellular, satellite, or other authorized internet service under the relevant provider terms and applicable law.

SETA Connect 001 governs the proposed lawful upstream and failover model. If all authorized upstream routes are unavailable, the network must operate in Intramesh-only mode and clearly state that public internet access is unavailable.

No system may bypass payment, authentication, captive portals, access controls, data limits, or provider restrictions. A community mesh may relay local traffic; it reaches the wider internet only through a working, authorized gateway.

## 4. Information package and manifest

Every shared information package should have a manifest. A suggested record:

| Field | Meaning |
|---|---|
| package_id | Stable unique package identifier |
| package_version | Version of the package format/content set |
| title | Human-readable package title |
| scope | Intended topic and geographic coverage |
| publisher | Responsible source or organization |
| source_uri | Original public source, when available |
| source_published_at | Source publication time, if known |
| retrieved_at | Time the source was obtained |
| reviewed_at | Time a human reviewer last checked it |
| review_due_at | Date for the next review |
| expires_at | Expiry time for time-sensitive content, if applicable |
| language | Content language |
| files | Relative path, size, media type, and digest for each file |
| verification_state | Official, source-confirmed, reported, unverified, expired, or withdrawn |
| reviewer | Authorized reviewer identifier, not a public personal profile |
| signature | Optional signature metadata under a separately approved key-management design |

A digest can show that a file matches the digest recorded in the manifest. It does not prove that the source was truthful, current, complete, or safe. Human source review remains necessary.

## 5. Source verification and publication states

Use these states consistently:

- **Official:** issued by a competent public authority or the named organization itself. Confirm that the source is genuine.
- **Source-confirmed:** checked against the cited original source by a reviewer.
- **Reported:** received from a person or third party but not independently confirmed.
- **Unverified:** source or content has not been checked.
- **Expired:** outside its stated validity or review period.
- **Withdrawn:** removed from circulation because it was corrected, superseded, or found unsuitable.

Rules:
- Preserve original source attribution and retrieval date.
- Do not rewrite official instructions in a way that changes their meaning.
- Do not publish rumors, predictions, or speculation as facts.
- Do not convert a social-media post or private message into an official alert.
- Mark time-sensitive information with a visible last-checked time.
- Expire or re-check dynamic information such as road closures, shelter availability, weather notices, and service hours.
- When sources disagree, show the disagreement and defer to the competent authority for instructions.

## 6. Message authenticity and integrity

For information shared through AAPCO systems:
- Display the publishing organization, document identifier, version, and publication time.
- Preserve the original source link or citation where available.
- Use authenticated administrator accounts and role-based publishing permissions.
- Keep a revision history and correction record.
- Use file digests to detect accidental or malicious alteration.
- Consider digital signatures only after a key-management plan defines issuance, storage, rotation, revocation, and recovery.
- Never treat an unsigned message as authoritative merely because it appears on an AAPCO-branded page.

Do not publish private cryptographic keys, API tokens, passwords, recovery codes, or network credentials in packages, source control, QR codes, or public messages. A QR code is only a pointer or data carrier; it does not establish authenticity by itself.

## 7. Communications fallback matrix

| Condition | Available path | Required status message |
|---|---|---|
| Internet and local network available | Approved online services plus Intramesh | Connected; identify local and external services separately |
| Internet unavailable; local network healthy | Intramesh and local information library | Local-only; public internet unavailable |
| Local network unavailable; device library present | Personal offline files and printed references | Device-only; shared local services unavailable |
| Device unavailable | Printed contacts and other household-approved methods | Device recovery required |
| All digital methods unavailable | Printed plan and in-person arrangements where safe | Digital communication unavailable |

This matrix describes information access, not guaranteed communications coverage. Cellular calls, text messages, public alert systems, radio services, and emergency calling depend on their own infrastructure and may fail independently. Use official emergency channels and devices as directed by local authorities.

## 8. Offline maps and public-resource directories

For every offline map or directory, record:
- Provider and original source.
- Geographic coverage.
- Download or retrieval date.
- Data version, if provided.
- Known limitations, including missing roads or incomplete accessibility information.
- Review date.

A map stored offline may be stale. It must not override road closures, evacuation instructions, posted restrictions, or current directions from authorities. Do not map private residences, sensitive facilities, or personal locations without a legitimate need and appropriate consent.

Directories should link to official public pages where possible and state that contact details and availability may change. Do not guarantee that a listed shelter, clinic, transport service, or aid provider is open or accepting people unless the provider confirms it.

## 9. SETA / Agence integration

This specification connects to existing project work without claiming unimplemented capability:

- **AAPCO Continuity Architecture 001:** supplies the operating modes, identity manifest, artifact store, checkpoint, event ledger, recovery verifier, and synchronization adapter concepts.
- **SETA Connect 001:** governs lawful upstream classes, gateway separation, failover, and local-only status.
- **GIT-001 Offline Repository Runbook:** provides the existing procedure for local Git work, portable bundles, restore, and deliberate reconnection.
- **Agence by SETA:** may host a read-only local documentation catalogue when that capability is implemented and tested.
- **ATLAS / ARK:** may provide structured indexes for approved knowledge packages after access control, provenance, and offline behavior are specified.

A Git bundle is not a complete backup of every project asset. Git LFS payloads, submodule working trees, ignored/untracked files, secrets, local configuration, and dependency caches require separate review and backup. Follow GIT-001.

## 10. Privacy, security, and acceptable use

- Collect the minimum operational metadata required.
- Keep private household, health, identity, and financial records out of shared information packages.
- Separate guest access from administration, source repositories, model storage, and backups.
- Apply updates and restrict administrative access to authorized maintainers.
- Use encrypted storage for sensitive backups and protect recovery keys separately.
- Define retention and deletion rules for logs and user-submitted reports.
- Do not monitor private communications or inspect content beyond a documented, lawful operational need.
- Do not use the network for harassment, doxxing, impersonation, unlawful interception, or evasion of provider controls.
- Maintain a documented process to suspend a compromised node or revoke access.

A private network does not make all connected devices safe. A device with unknown provenance or compromised software must not be trusted with sensitive information.

## 11. Failure and recovery procedures

### Loss of upstream internet
1. Confirm the gateway's reported state.
2. Display local-only status.
3. Keep approved local services available if safe.
4. Queue optional synchronization without repeatedly retrying in a way that exhausts resources.
5. Do not claim that internet, cloud, or emergency communications remain available.

### Loss of local server
1. Stop serving corrupted or inconsistent content.
2. Preserve logs needed for diagnosis without exposing secrets.
3. Restore from a known-good configuration and verified backup.
4. Validate package manifests and permissions.
5. Reopen services only after an authorized reviewer approves the check.

### Suspected tampering or compromised node
1. Isolate the affected node using the documented operator control.
2. Preserve relevant evidence and timestamps.
3. Revoke or rotate affected credentials through the approved process.
4. Verify backups and known-good artifacts independently.
5. Do not distribute suspect packages.
6. Record the incident and review before reconnecting the node.

### Conflicting or stale information
1. Mark the item as disputed or expired.
2. Stop further distribution pending review.
3. Check the original source and publication time.
4. Publish a correction with a revision reference.
5. Preserve the correction history.

## 12. Prototype implementation phases

| Phase | Deliverable | Acceptance evidence |
|---|---|---|
| 0 — Documentation | Approved source policy, package manifest, threat model, privacy and retention rules | Governance review record |
| 1 — Personal library | Curated offline document pack and manifest | Files open with network disabled; manifest inventory matches |
| 2 — Local service | Read-only local documentation endpoint | Authorized local client can read; guest cannot reach administration |
| 3 — Integrity | Digest generation and verification | Altered file is detected; original remains recoverable |
| 4 — Synchronization | Explicit one-way test transfer between approved nodes | Authentication, digest check, conflict detection, and logs pass |
| 5 — Recovery | Restore local service and content from independent backup | Restore test recorded with hashes and result |
| 6 — Upstream integration | Authorized gateway and visible local-only/connected states | WAN removal preserves approved local service; no unauthorized route is used |

Do not skip directly to a public community deployment. Each phase requires a documented owner, test environment, rollback plan, and approval.

## 13. Acceptance test plan

The following are required future tests; none are claimed as executed by this document.

- With WAN disconnected, a local client can open the approved offline document library.
- The local status page clearly reports local-only mode.
- A guest client cannot reach administrative interfaces or private repository storage.
- A package manifest identifies all expected files and their digests.
- A deliberately altered test file fails digest verification.
- An expired test notice is visibly labeled expired.
- A conflicting synchronization update is preserved for review rather than silently overwriting content.
- A restored server uses a verified backup and documented configuration.
- Logs do not contain credentials, recovery codes, or unnecessary personal information.
- Reconnection to an upstream requires an authorized route and does not bypass provider controls.

Record the test date, software versions, environment, operator, result, evidence location, and unresolved defects.

## 14. Operational readiness checklist

- [ ] Information sources and review owners are assigned.
- [ ] Package manifest format is agreed and versioned.
- [ ] Personal and shared data are separated.
- [ ] Local network zones and access roles are documented.
- [ ] Local-only status is visible and accurate.
- [ ] Synchronization is explicit and conflict-aware.
- [ ] Backup scope includes non-Git assets where required.
- [ ] Restore procedures have been tested.
- [ ] Credentials and keys are handled outside public repositories.
- [ ] Public communications have an expiry and correction process.
- [ ] All upstream connectivity is authorized.
- [ ] No claim of emergency-service capability is made.

## 15. Governance and limitations

This document is a proposed architecture and operating specification. It does not prove that a network, local server, synchronization service, radio system, public portal, or emergency communication capability has been deployed.

Any radio transmission, public connectivity service, data collection, public information distribution, or community network deployment requires separate review of applicable law, licensing, provider terms, privacy, accessibility, cybersecurity, site permission, funding, and operational responsibility.

A local information network can preserve selected knowledge and coordination tools. It cannot guarantee connectivity, verify every report automatically, replace official public alerts, or ensure physical safety.

## 16. Review record

| Field | Value |
|---|---|
| Document | AAPCO-CCOIN-006 |
| Version | 1.0 draft |
| Status | Proposed; implementation and governance review pending |
| Owner | AAPCO documentation steward (to be assigned) |
| Review interval | At least annually and after material architecture or policy changes |
| Approval | Pending |

---
*Keep knowledge close, keep sources clear, and keep every connection lawful. Preserve. Protect. Continue.*
