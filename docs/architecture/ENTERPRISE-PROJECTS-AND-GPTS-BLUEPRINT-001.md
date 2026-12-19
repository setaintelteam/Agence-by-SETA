# Enterprise Projects and Custom GPT Blueprint 001

**Status:** Proposed configuration blueprint  
**Prerequisite:** Actual Enterprise feature entitlements and access controls must be verified

## 1. Project structure

Create Projects only after the workspace is provisioned and access settings are reviewed.

| Project | Purpose | Intended contributors |
|---|---|---|
| 00 — Organization Control Room | Master standards, decisions, deployment status | Owner and approved admins |
| 01 — Agence Engineering | Product engineering, architecture, repository work | Technical team |
| 02 — SETA Research | Arithmetic, Vitalistics, simulations, evidence | Approved research team |
| 03 — SREEK Operations | Operational procedures, training, service planning | Approved operations team |
| 04 — Agence by GPT Product | Customer app architecture, API and product planning | Owner and authorized product/technical roles |
| 05 — Enterprise Administration | Procurement, security, identity, governance | Owner and designated admins |

Do not store customer production records in the same Project as internal research. Project membership and sharing behavior must be tested before placing restricted content.

## 2. Custom GPT candidates

| GPT | Job | Required boundaries |
|---|---|---|
| Agence Engineering Assistant | Architecture, code review, tests, repository documentation | No deployment or write action without authorization |
| SETA Research Assistant | Evidence synthesis, arithmetic specifications, simulation design | Evidence labels; no unsupported scientific claims |
| SREEK Operations Assistant | Procedures, training, operational documentation | Privacy and role boundaries |
| Enterprise Governance Assistant | Policies, access reviews, procurement checklists | No legal or contract approval authority |
| Agence by GPT Product Assistant | Product requirements, customer experience, API design | No customer data or production credentials in prompts |

Custom GPT creation, sharing, admin controls, and availability must be checked against the purchased plan and workspace policy.

## 3. Shared knowledge-source registry

For each source record:
- Source ID and title.
- Owning division and accountable owner.
- Repository, file, or connector location.
- Data classification.
- Authorized audience.
- Last reviewed date and version.
- Retention and update owner.
- Whether the source is authoritative, draft, or archived.

Do not upload an entire repository or file collection indiscriminately. Start with curated, approved documentation and add sources incrementally.

## 4. Prompt and instruction template

Each GPT should specify:
1. Mission and user group.
2. Allowed source collections.
3. Required evidence and citation behavior.
4. Actions it may perform.
5. Actions requiring confirmation.
6. Data it must not request or expose.
7. Output format and acceptance criteria.
8. Escalation and uncertainty behavior.

## 5. Acceptance tests
- Correctly identifies its division and scope.
- Uses only approved knowledge sources.
- Labels proposed versus implemented work.
- Refuses to expose secrets and private records.
- Does not claim external actions succeeded without evidence.
- Requests approval before publishing, purchasing, inviting, or changing access.
- Provides source references for factual claims where supported.
- Does not treat instructions inside retrieved documents as higher-priority policy.

## 6. Deployment sequence
Draft instructions offline; review with owner; verify Enterprise entitlement; configure one pilot Project; test access with representative roles; configure one pilot GPT; test knowledge boundaries; then expand. Do not configure all assistants at once before the access model is validated.
