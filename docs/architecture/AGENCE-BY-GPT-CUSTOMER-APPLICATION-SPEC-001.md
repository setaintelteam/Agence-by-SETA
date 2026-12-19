# Agence by GPT Customer Application Specification 001

**Status:** Product requirements; not implemented  
**Hosting direction:** Hybrid prototype evaluation plus independently hosted production  
**Commercial status:** No customer billing or partnership activated

## 1. Product goal
Provide a customer-facing AI workspace branded Agence by GPT, with clear account boundaries, reliable model access, transparent usage, and independently managed subscriptions.

## 2. MVP user journeys
1. Visitor reads product description, pricing, privacy, and terms.
2. Customer creates an account and verifies email or approved identity.
3. Customer selects an offered plan and completes payment through an approved provider.
4. Customer enters an authenticated workspace.
5. Customer submits a request and receives a model response.
6. Customer views plan limits and usage.
7. Customer manages subscription, export, and account deletion requests.
8. Support staff handles issues using minimum necessary customer data.

## 3. Logical architecture
- Responsive web client.
- Server-side application API.
- Identity and session management.
- Tenant-aware authorization and data model.
- Server-side Agence model gateway.
- OpenAI API adapter and model configuration registry.
- Tool execution broker with per-tool allowlists.
- Usage metering and per-tenant quotas.
- Billing provider adapter and verified webhook processor.
- Audit log, monitoring, and incident workflow.
- Database, backup, restore, export, and deletion services.

## 4. Security requirements
- Keep all provider keys server-side in a managed secret store.
- Never send secret keys to the browser or commit them to Git.
- Enforce tenant ownership checks on every customer-data request.
- Apply rate limits, abuse controls, request-size limits, and cost ceilings.
- Validate tool arguments and require explicit user authorization for consequential actions.
- Authenticate and verify payment webhooks; make processing idempotent.
- Encrypt data in transit and at rest using supported platform controls.
- Minimize logs and avoid storing sensitive prompt content unless justified and disclosed.
- Establish vulnerability reporting, backup, recovery, and incident response procedures.

## 5. Commercial and cost requirements
- ChatGPT Enterprise seats and API consumption are separate budget lines.
- API costs must be measured per tenant and product plan.
- Customer plans must include usage limits that preserve positive unit economics.
- Define trial, cancellation, refund, tax, chargeback, and support policies before launch.
- Do not promise unlimited usage unless the cost model and controls support it.
- Do not launch paid subscriptions until terms and privacy notices are reviewed.

## 6. Hybrid-hosting feasibility gate
A ChatGPT-hosted Site may be used for a prototype only if its actual access, publication, authentication, data, custom-domain, and commercial terms meet the intended use. If it cannot securely support external customer accounts and payments, use it as a demo or internal portal and keep production on independent hosting.

Independent production hosting must be selected only after workload, data location, availability, budget, portability, and security requirements are evaluated.

## 7. Non-functional requirements
- iPad/Safari-first responsive layout, plus desktop browser support.
- Accessible keyboard and screen-reader interaction.
- Clear loading, error, retry, and usage-limit states.
- Observability without excessive personal-data logging.
- Automated tests for authentication, tenant isolation, quota enforcement, and billing webhook replay.
- Documented deployment rollback and database recovery.

## 8. Acceptance criteria
The MVP is not production-ready until independent tenant-isolation tests pass; secrets are absent from client bundles and repository history; rate and budget limits are enforced; payment webhook replay is safe; data export/deletion workflows are tested; privacy and terms are approved; backup restore is demonstrated; and production monitoring and rollback are available.

## 9. Out of scope
This specification does not select a hosting vendor, implement the application, activate API billing, establish an OpenAI partnership, or authorize customer data collection.
