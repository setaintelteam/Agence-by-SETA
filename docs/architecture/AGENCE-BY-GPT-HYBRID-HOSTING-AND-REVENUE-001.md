# Agence by GPT Hybrid Hosting and Revenue 001

**Status:** Proposed architecture; no hosting provider or commercial partnership selected  
**Product boundary:** Agence by GPT is separate from Agence by SETA  
**Execution mode:** Design and documentation only; no paid resources or external deployment

## Purpose
Define a customer-facing Agence by GPT product that may use OpenAI models and tools while preserving an independent application layer, customer accounts, billing, and deployment control.

Agence by SETA remains separately hosted and independently governed. Shared business ownership or an internal revenue allocation does not merge the products, repositories, customer databases, credentials, or intellectual property.

## Hybrid hosting model

### A. ChatGPT-hosted prototype path
Investigate any currently available ChatGPT Sites or similar publishing capability as a prototype or lightweight experience.

Before using it for paying customers, verify:
- Availability to this workspace and plan.
- Whether public or customer-facing publishing is permitted.
- Custom-domain support and branding constraints.
- Customer authentication and tenant separation.
- Data storage, database, file, and usage limits.
- Payment-provider integration and subscription lifecycle support.
- Commercial terms, availability, support, and portability.
- Whether customer use requires each customer to hold a ChatGPT account.

Do not represent a published workspace Site as a full SaaS platform until these criteria are demonstrated.

### B. Independently hosted production path
Keep the production application portable and provider-independent.

Logical components:
1. Web client and accessible responsive UI.
2. Application API and account/session service.
3. Tenant and authorization layer.
4. Agence model gateway.
5. OpenAI API adapter.
6. Tool and connector adapters with explicit scopes.
7. Usage metering, quotas, and abuse controls.
8. Subscription and payment integration.
9. Audit events and operational monitoring.
10. Data store and backup/restore process.

No API key may be placed in browser code, public repositories, or client-visible configuration. Model requests must pass through a server-side gateway with per-customer authorization, rate limits, budget limits, and audit-safe metadata.

## API and subscription separation
ChatGPT Enterprise seat fees and OpenAI API consumption are separate cost categories. Do not assume Enterprise seats include unlimited API calls or customer-facing application usage.

The customer application must use a separately authorized API project and credentials; enforce per-user and per-tenant quotas; set spending alerts and stop conditions where supported; track usage and model costs; prevent one customer's activity consuming another's allocation; provide clear customer terms and privacy disclosures; and keep billing records separate from model usage records.

## Product boundary
Agence by GPT may use OpenAI models and tools under applicable OpenAI terms. It must not imply that OpenAI owns, endorses, or is a commercial partner of Agence by GPT unless a written agreement authorizes that claim.

Agence by SETA remains a separate product, codebase, deployment, and intellectual-property boundary. Cross-product links or integrations require explicit interface contracts and data-sharing review.

## Revenue arrangements

### Track A — Internal business revenue allocation
The previously discussed 60% Agence by GPT operations, 20% SETA research and development, 10% SREEK Forces operations, and 10% business reserve is a proposal only.

It is not an executed agreement, legal ownership allocation, accounting policy, or promise of distributable profit. Before adoption, define legal entities and contracting party; gross receipts versus net distributable revenue; treatment of API, hosting, payment, tax, refunds, chargebacks, and support costs; IP ownership and licensing; approval authority and accounting records; and tax/legal review.

### Track B — Official OpenAI partnership or revenue-sharing
Investigate whether OpenAI offers a relevant partner, referral, reseller, marketplace, or other commercial program. Do not assume a revenue share exists or that API use qualifies.

No OpenAI name, logo, partnership, referral, or revenue-sharing claim may be used in marketing without written authorization and compliance with applicable brand and program terms.

## Commercial readiness gates
Do not accept paid customers until authentication and tenant isolation are implemented and tested; privacy policy, terms, refund/cancellation, and support paths are reviewed; API cost and quota controls are tested; payment webhooks are authenticated and idempotent; customer data export/deletion and incident response are defined; availability, backup, and recovery expectations are documented; and security review and production acceptance are complete.

## Current maturity
| Capability | Maturity |
|---|---|
| Hybrid hosting concept | L1 — proposed |
| ChatGPT-hosted Site feasibility | L0 — unverified |
| Independent production architecture | L2 — specified here |
| Customer authentication and tenant isolation | Not implemented by this document |
| API gateway and metering | Not implemented by this document |
| Payments and subscriptions | Not implemented by this document |
| OpenAI partnership / revenue share | L0 — inquiry required |
| Internal revenue allocation | L1 — proposed only |

## Non-goals
This document does not establish a production application, select a hosting vendor, purchase API credits, create a partnership, authorize customer billing, or grant rights to OpenAI intellectual property beyond applicable terms.
