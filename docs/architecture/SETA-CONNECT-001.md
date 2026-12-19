# SETA Connect 001 — Lawful Connectivity and Network Continuity

- **Document ID:** CONNECT-001
- **Version:** 0.1.0
- **Status:** Proposed architecture; no network deployed by this specification
- **Target:** January 2027 prototype, subject to upstream and equipment availability

## 1. Purpose

Provide a managed way for Agence and authorized participating users to reach available internet connections while preserving local Intramesh operations during provider outages.

## 2. Service promise

SETA Connect may offer no-fee access to end users when the upstream is public, sponsored, grant-funded, partner-provided, or voluntarily shared with explicit permission. SETA cannot promise free global internet, create upstream connectivity from nothing, or guarantee availability when all providers fail.

A mesh network connects nearby nodes and local services. It reaches the public internet only when at least one node has an authorized, functioning upstream route.

## 3. Approved upstream classes

| Class | Example | Conditions |
|---|---|---|
| Public access | Public library or municipal Wi-Fi | Follow posted terms and access rules |
| Sponsored | Business or donor-funded broadband | Written permission and disclosed limits |
| Partner share | Organization voluntarily shares a connection | Written authorization and network isolation |
| Community wireless | Locally operated fixed wireless | Site permission, applicable law, provider rights and radio compliance |
| Cellular | Commercial mobile hotspot/router | Active authorized plan and coverage |
| Satellite | Commercial satellite terminal | Active service, unobstructed site and provider terms |
| No upstream | All routes unavailable | Intramesh-only mode; no public internet claim |

No method may bypass authentication, captive portals, subscription charges, data caps, or provider controls.

## 4. Topology

- Intramesh LAN: private address space, local DNS, local application endpoints.
- Gateway: firewall/router with explicit zone separation.
- Upstream interfaces: individually named, health-checked and policy-controlled.
- Client access: authenticated SSID or approved guest network.
- Local services: Agence, PMA, Git, cache, messaging and local records.
- Remote services: available only through a controlled egress policy.

Guest/community traffic must be isolated from administration, repository, storage, and model-management networks.

## 5. Failover behavior

1. Monitor each authorized uplink using multiple health signals.
2. Mark an uplink degraded only after a bounded failure threshold.
3. Select another authorized healthy uplink according to operator policy.
4. Preserve active local sessions where possible; do not promise seamless session migration.
5. If no uplink is healthy, disable external routing and retain Intramesh services.
6. Record transitions and notify the operator.
7. Require deliberate approval before enabling a newly discovered or untrusted network.

No automatic connection to unknown open networks.

## 6. Privacy, safety and abuse controls

- Publish a plain-language acceptable-use and privacy notice.
- Collect the minimum operational data necessary.
- Use client isolation for guest access.
- Apply bandwidth fairness, rate limits, malware/domain protections where lawful, and abuse response.
- Do not inspect private content unnecessarily.
- Do not operate an anonymous unrestricted proxy.
- Protect router administration with unique credentials and updates.
- Keep network management separate from guest traffic.
- Maintain a physical/logical disable control.
- Review applicable federal, state, local, radio, privacy, and ISP terms before any community deployment.

## 7. Cost and funding transparency

"Free to user" does not mean cost-free to operate. Record upstream subscription, hardware, power, site, maintenance, and replacement costs. Potential funding includes sponsorship, donations, grants, partner contributions, and voluntary in-kind service. No spending is approved by this specification.

## 8. Prototype acceptance tests

- Local Agence remains reachable with WAN cable disconnected.
- Local Git and PMA endpoints remain reachable during upstream failure.
- Guest clients cannot access management or private storage.
- A permitted upstream can be selected and disabled by an operator.
- Unauthorized uplink or credential is rejected.
- Gateway logs show route state changes without recording secrets.
- With all uplinks unavailable, the interface clearly reports local-only service.
- Restore from saved router configuration is tested.
- No test relies on circumventing a provider's access controls.

## 9. Open decisions

- Router/AP platform and firmware.
- Site and coverage area.
- Approved upstream provider/partner.
- Client authentication method.
- Guest bandwidth and acceptable-use policy.
- Monitoring and retention.
- Power backup target.
- Funding source and ongoing operator responsibility.
