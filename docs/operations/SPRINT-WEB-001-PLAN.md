# Sprint WEB-001 — Unified Agence by SETA Web Application

**Status:** Active — foundation and interface prototype  
**Branch:** `feat/agence-unified-web-app-001`  
**Date opened:** 2026-12-16  
**Primary objective:** Deliver a browser-accessible Agence application shell that integrates SETA Console and ATLAS as first-class workspaces within one product.

## Product definition

Agence is the host application and shared navigation/workspace layer. SETA Console is the governed operations and administration workspace. ATLAS is the engineering, repository, project and simulation workspace. Neither Console nor ATLAS is a separate top-level product requiring a separate sign-in.

## Delivery principles

1. Preserve the existing repository architecture, contracts, validators and tests.
2. Documentation and interface contracts precede live integrations.
3. No new spending, paid services, production activation or infrastructure replacement in this sprint.
4. Keep identity trust boundaries: never collect or store passwords in the frontend; future sign-in must delegate to an approved identity provider.
5. All initial UI data is explicitly demo/mock data. Never imply that a service, agent, repository, compute resource or integration is live unless verified by an authenticated backend.
6. No browser-side secrets, API keys or privileged tokens.
7. Responsive design must work on iPad Safari, desktop and mobile.
8. Build toward an API-first, TypeScript-safe architecture; the initial static shell intentionally adds no framework or dependency.
9. Preserve current Git history and media assets; this sprint does not delete, rewrite or relocate repository history or assets.
10. Test-only/simulation mode is the default for any future execution feature.

## Workstreams and deliverables

| ID | Workstream | Deliverable | Acceptance evidence |
|---|---|---|---|
| WEB-01 | Product architecture | Unified application boundary and navigation model | This plan and architecture contract |
| WEB-02 | Web shell | Responsive app shell, sidebar, top bar, workspace switcher | Browser smoke review |
| WEB-03 | Agence home | Overview, activity and capability cards with demo labels | No false live-state claims |
| WEB-04 | Console workspace | Console overview, service maturity, safe operations panel | Read-only prototype; no privileged actions |
| WEB-05 | ATLAS workspace | Projects, repository and simulation overview | Clearly marked sample data |
| WEB-06 | Intelligence workspace | Agent/workflow catalogue and task intake concept | No execution until backend exists |
| WEB-07 | Identity and access | Vera Key integration contract and trust boundaries | No password fields or secret storage |
| WEB-08 | API contracts | Frontend-to-backend contract and error states | Versioned interface spec |
| WEB-09 | Quality | Accessibility, responsive and security review | Checklist and reproducible checks |
| WEB-10 | Release | Preview/deployment decision | Explicit owner approval; no deployment implied |

## Application information architecture

- **Home:** unified status, recent activity, shortcuts and onboarding.
- **Agence Intelligence:** agent catalogue, skills, tasks, workflow runs and evidence.
- **SETA Console:** service catalogue, health, task queue, audit, permissions and configuration.
- **ATLAS:** projects, repository explorer, builds, simulations, datasets and compute allocation.
- **SF-001:** arithmetic ledger and record registry.
- **Developer:** APIs, schemas, SDKs, integrations and documentation.
- **Research:** Vitalistics, Health & Longevity, arithmetic and scientific workspaces.
- **Settings:** profile, identity provider handoff, sessions, access policy and preferences.

## Shared shell requirements

- Persistent left navigation on wide screens; collapsible navigation on narrow screens.
- Workspace identity and breadcrumb in the top bar.
- Global search UI (non-functional until backed by an authorized search API).
- Notifications and profile controls only show sample states in prototype.
- Keyboard-visible focus, semantic landmarks, sufficient contrast and reduced-motion support.
- Empty, loading, error, disconnected and permission-denied states.
- No secrets in local storage, session storage, query strings or source files.

## Security and trust boundaries

The browser is an untrusted client. All authorization, identity verification, secrets, data access and consequential actions must be enforced server-side. UI visibility is not authorization. The frontend must never accept or store a user's Vera Key password, ID.me credentials, Login.gov credentials, OAuth client secret or provider access token. Authentication must use provider-hosted redirects and server-managed sessions with secure, HttpOnly, SameSite cookies. CSRF protections, origin checks, rate limits, audit events and session revocation are backend responsibilities.

## Integration sequence

1. Static interface shell with synthetic data.
2. Versioned read-only API contracts and service status adapter.
3. Identity provider selection and secure server-side session adapter.
4. Console read-only service/task views.
5. ATLAS project/repository read-only views.
6. SF-001 qualified persistence adapter.
7. Explicitly authorized test-only task submission and status polling.
8. Audited integrations and production readiness review.

## Out of scope for this sprint

- Production authentication or account registration.
- Live agent execution, command execution or shell access.
- Direct Make activation, webhook invocation or paid API usage.
- Cloudflare DNS/deployment changes.
- Physical GPU provisioning, real compute claims or hardware control.
- Payment processing, membership billing or financial transactions.
- Medical diagnosis, clinical decision support or access to medical records.
- Production data migration or destructive repository cleanup.

## Exit criteria

- [ ] Architecture and trust boundaries documented.
- [ ] Responsive shell exists in repository.
- [ ] Console and ATLAS are navigable inside Agence.
- [ ] All prototype content is visibly labeled demo/sample.
- [ ] No password collection or client-side secrets.
- [ ] Keyboard navigation and mobile layout reviewed.
- [ ] Static smoke checks pass.
- [ ] API contract and integration backlog documented.
- [ ] Preview deployment is separately approved and verified.
- [ ] No production readiness claim without backend, identity, security and operational evidence.

## Next milestone

WEB-001A establishes the shell and workspace routes. WEB-001B will add a typed API contract, mock adapter boundary and tests. WEB-001C will map existing Console and ATLAS capabilities to the actual repository implementation without promoting unverified capabilities to live status.
