# SETA GPT Business, API Budget & Revenue Incentive Plan

**Document ID:** SETA-GPT-REVENUE-001  
**Date:** 2026-12-14  
**Status:** Financial planning only; no purchase, upgrade, API spend, revenue share, or compensation agreement is authorized by this document.

## 1. Separate the three money flows

1. **ChatGPT membership:** subscription expense for people using the workspace.
2. **OpenAI API usage:** separate usage-based infrastructure expense for Agence applications and agents. A ChatGPT Business subscription does not automatically include general API usage; eligible subscription API-credit benefits must be claimed and are subject to program terms.
3. **SETA revenue and compensation:** revenue earned by SETA from customers, contracts, licenses, and eligible awards. Compensation to human employees/contractors and any ownership distributions are separate legal/accounting arrangements.

GPT, a model, or an AI assistant is not a legal employee or revenue-share counterparty. Do not promise a percentage of SETA revenue to GPT/OpenAI or describe subscription payments as royalties. Pay providers only under their published or contracted billing terms.

## 2. Current ChatGPT Business reference pricing

Official OpenAI pricing pages checked 2026-12-14 list:
- Standard seat: $25 per user/month billed monthly, or $20/month when billed annually.
- Premium seat: $125 per user/month billed monthly, or $100/month when billed annually.
- A Business workspace can start with one paid seat. Standard includes ChatGPT, Work and Codex; Premium provides higher usage limits.
- Business API credits are a separate eligible benefit: $20 per Standard paid seat or $100 per Premium paid seat per billing cycle, pooled and capped at $500 per workspace/month, subject to eligibility, activation, and expiry rules. Credits are not cash and do not eliminate all API costs.

Prices, seat eligibility, usage limits, and credits can change; confirm checkout and current terms before purchasing.

## 3. Recommended low-risk adoption path

### Stage A — current access / no new spending
- Continue documentation, architecture, repo review, and public-source research with available access.
- Use human-in-the-loop agent role simulations and existing GitHub integration.
- Do not activate paid API keys, paid cloud infrastructure, or paid seats without explicit budget approval.

### Stage B — one-seat Business pilot
- Start with one Standard seat on monthly billing only if the workspace and admin features materially help the work.
- Budget ceiling: $25/month subscription before taxes, plus $0 API spend until a separate cap is approved.
- Measure whether it reduces time per accepted repository change, proposal artifact, and research brief.
- Upgrade to annual billing only after a 60-day usage review and sufficient cash runway.
- Premium is not recommended as the default; consider only if usage limits measurably block work and the budget is approved.

### Stage C — API integration
- Keep API usage in a separate project and budget.
- Begin with a hard monthly cap (suggested pilot cap: $25–$50, only after approval), per-task caps, model routing, caching, batch jobs where appropriate, and automatic stop on budget threshold.
- Claim eligible Business API credits only after verifying account/workspace ownership, eligibility and the target API organization.
- Track cost per accepted result, not tokens alone.
- Never embed API keys in repository files, prompts, client apps, or logs.

## 4. Proposed operating budget

| Cost center | Pilot ceiling | Approval |
|---|---:|---|
| ChatGPT Business Standard | $25/month | Founder/workspace owner |
| API usage | $0 until separately approved; then $25–$50/month pilot cap | Founder + budget owner |
| Cloud/hosting | $0 new spend in current phase | Explicit approval |
| Research datasets/tools | $0 new spend in current phase | Explicit approval |
| External consultants/lab work | Quote and scope first | Contract approval |
| Contingency | No automatic draw | Founder approval |

This is a planning ceiling, not a statement that funds are available. Do not buy multiple seats for AI agents: model agents are software workloads, not human workspace members. Add seats only for actual people who need access.

## 5. SETA revenue allocation proposal

For commercial receipts, use a cash waterfall rather than an unconditional gross-revenue split:

1. Taxes, refunds, chargebacks, and legally required remittances.
2. Direct delivery costs, subcontractors, cloud/API usage, materials, and customer support.
3. Restricted grant/contract funds remain in their required project accounts and are used only for approved purposes.
4. Operating reserve and working capital.
5. Approved R&D reinvestment.
6. Human compensation and milestone bonus pool.
7. Owner distributions only after solvency, tax, debt, and governance requirements are satisfied.

### Illustrative allocation of distributable operating surplus

After direct costs, taxes, restricted-fund obligations, and required reserves are handled:

| Use | Planning share |
|---|---:|
| R&D reinvestment | 35% |
| Operating reserve / working capital | 25% |
| Human contributor bonus pool | 10% |
| Product, customer acquisition and support | 20% |
| Owner distribution pool | 10% |

These percentages are a starting scenario, not an adopted policy or legal entitlement. Adjust by business line, contract restrictions, cash needs, and tax/accounting advice. A grant-funded project cannot distribute restricted grant dollars as bonuses unless the award rules and approved budget explicitly permit the compensation.

## 6. Human contributor bonus policy

- Establish a bonus pool only from collected, unrestricted cash and only after delivery costs and reserves.
- Suggested pool: 5–10% of eligible project contribution margin, subject to a written annual cap.
- Award on accepted milestones: reproducible test pass, independently reviewed research artifact, signed customer acceptance, successful deployment, or documented cost/quality improvement.
- Define eligibility, contribution attribution, review, payment timing, dispute handling, tax treatment, and clawback for fraud or material misrepresentation.
- No bonus for raw token volume, number of generated files, unsupported claims, or grant submission alone.
- Founder/owner compensation and equity are separate from project bonuses.
- All arrangements require written agreements and legal/accounting review.

## 7. GPT / provider economics and strategic relationship

- SETA pays subscription/API charges as a customer under provider terms.
- SETA may build products on top of permitted APIs, subject to usage policies, privacy obligations, intellectual-property terms, and customer contracts.
- There is no assumed revenue share, endorsement, partnership, or preferential funding from OpenAI.
- If a formal commercial partnership, credit program, or reseller agreement becomes available, evaluate its written terms independently.
- Maintain provider portability: adapter contracts should allow alternate models where feasible, with quality/cost/security evaluations.

## 8. Unit economics dashboard

Track monthly:
- Subscription cost and active human seats.
- API cost by project, model, task, and accepted output.
- Cost per accepted task and cost per proposal package.
- Human review time and correction rate.
- First-pass test pass rate and rework rate.
- Revenue collected, direct margin, receivables age, and runway.
- Gross margin by product and customer retention.
- Grant funds received, spent, committed, and remaining by award.

## 9. Approval gates

- [ ] Confirm legal entity and who may enter contracts.
- [ ] Confirm current cash position and monthly affordability.
- [ ] Approve one-seat Business pilot or defer.
- [ ] Set separate API organization and hard usage cap.
- [ ] Review API-credit eligibility and activate only with explicit consent.
- [ ] Adopt a human contributor bonus agreement.
- [ ] Obtain tax/legal review of revenue allocation, compensation and award restrictions.

**Acceptance:** no new subscription, API key, API charge, bonus commitment, or revenue distribution occurs solely because this plan exists.
