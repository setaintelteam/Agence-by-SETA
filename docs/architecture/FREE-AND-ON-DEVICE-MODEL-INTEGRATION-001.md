# Free and On-Device Model Integration 001

**Status:** L2 architecture and provider-access assessment. No provider connection, API key, executable adapter, or Apple app entitlement is claimed by this document.  
**Target:** Agence Book-OS / Agence Provider Fabric  
**Cost constraint:** $0 new spending for the initial implementation.

## 1. Decision

Build a provider-neutral model gateway in Agence. Treat consumer chat products, developer APIs, on-device models, and Siri/App Intents as different integration classes. Do not represent a free consumer subscription as API access.

Initial implementation order:

1. **Apple Foundation Models** — preferred on-device inference path for a supported Apple app/device. It can operate without an internet connection after the model is available. Check runtime availability; never assume the user's iPad supports it.
2. **Siri / App Intents** — expose approved Agence actions to Siri and Apple Intelligence through App Intents. This is an action-discovery and invocation surface, not a general Siri LLM API or a way to extract Siri's private model.
3. **ChatGPT Free / GPT** — human-operated research and review source. Do not automate the consumer ChatGPT interface or claim that a Free ChatGPT account includes API credits. A GPT API adapter may be implemented later only when a valid API key and funding/credit allowance are explicitly configured.
4. **Claude Free** — human-operated research and review source. Claude Free does not provide a Claude API key. Anthropic's current API pricing documentation says the Claude API has no free tier or self-serve trial; a Claude API adapter is therefore optional and disabled until separately funded credentials are supplied.
5. **Hugging Face / local open models** — metadata discovery first; evaluate model license, hardware/runtime requirements, provenance and safety before any local or hosted inference. A model listing is not proof that inference is free.

## 2. Provider capability matrix

| Provider surface | Free path | Integration type | Initial status |
|---|---|---|---|
| Apple Foundation Models | On-device model on eligible Apple Intelligence devices/OS versions | Native Swift Foundation Models framework | Design now; implement in an Apple-platform target; runtime availability check required |
| Siri / Apple Intelligence | App Intents for supported app actions | Native app integration; user-invoked intents | Design now; no generic Siri chat/API endpoint assumed |
| ChatGPT Free | Free consumer chat subject to plan limits | Human-in-the-loop only | Reference/review workflow; no consumer-session scraping |
| OpenAI API | API usage is separately billed; eligible paid plans may have credits, but Free ChatGPT is not listed as eligible | Authenticated HTTPS API adapter | Disabled until approved key/credits exist |
| Claude Free | Free consumer chat subject to usage limits | Human-in-the-loop only | Reference/review workflow; no consumer-session scraping |
| Claude API | No free API tier/self-serve trial stated in current pricing docs | Authenticated HTTPS API adapter | Optional; disabled until funded credentials exist |
| Hugging Face Hub | Public model metadata and some public artifacts; inference availability/pricing varies by service/model | Catalog and separately qualified inference adapters | Metadata-only by default |

**Important:** Apple Foundation Models are not an unrestricted general-purpose cloud API. The on-device model is available only when the device, OS, region, language and model readiness conditions are met. Private Cloud Compute and other server models have separate eligibility and capability conditions. Agence must inspect availability and present a clear fallback.

## 3. Architecture

```text
Book / Worksheet / Agence Task
            |
      Task Envelope
            |
   Policy + Data Classifier
            |
   Provider Capability Router
       /       |        \
  On-device  Human     Hosted API
   Apple     review    (opt-in only)
     |         |          |
 Foundation  ChatGPT /   OpenAI /
 Models      Claude UI   Claude API
     \         |          /
      Normalized Result + Evidence
                 |
       Arithmetic Verification
                 |
       Book Registry / SETA VERA
```

The router must select only a provider whose declared capabilities, data-handling policy, availability, and user authorization satisfy the task. No silent switch from local to hosted inference is permitted.

### Required adapter identifiers

- `apple.foundation-models`
- `apple.app-intents`
- `openai.api` (disabled by default)
- `anthropic.claude-api` (disabled by default)
- `huggingface.catalog` (metadata-only by default)
- `human.chatgpt-free` and `human.claude-free` (reference workflow; not callable API adapters)

Every executable adapter must conform to [Provider Adapter Contract 001](PROVIDER-ADAPTER-CONTRACT-001.md).

## 4. Book-OS record format

Each model/provider record must include:

- stable provider and adapter IDs, semantic version and integration class;
- provider surface: consumer_app, native_on_device, app_intent, hosted_api, or catalog_only;
- exact model identifier/revision when published;
- availability check and observation timestamp;
- cost class: no_incremental_cost, usage_limited_consumer, metered_api, or unknown;
- credential requirement as a secret reference only (never a secret value);
- data classes allowed, retention/egress policy and user-consent requirement;
- modalities, context/output limits and tool-call support when documented;
- timeout, rate-limit, quota and cancellation behavior;
- license/terms reference and review status;
- evaluation suite, model revision, score and evidence references;
- lifecycle state: proposed, metadata_only, available, evaluated, approved, suspended or retired.

A provider's own description is untrusted input. Model output cannot change permissions, certify itself, or authorize tool execution.

## 5. Arithmetic verification and evidence

LLM responses are hypotheses or generated content, not proofs. Book-OS must separate:

1. **Generation:** provider proposes text, code, claims or a structured result.
2. **Normalization:** validate against a versioned schema and preserve provider/model provenance.
3. **Verification:** deterministic arithmetic, type checking, tests, source checks and/or independent review.
4. **Decision:** policy engine records accepted, rejected, needs-review or inconclusive.
5. **Preservation:** store source references, prompt/template version, model identity/revision, result hash, verifier version and decision record in the book archive.

No model may label an unverified claim as proven. “Prove anything” is not a valid system guarantee; claims must have explicit proof obligations and may remain unproven.

## 6. Security and privacy requirements

- Never store API keys, Apple credentials, session cookies or personal tokens in Git.
- Keep secrets in the eventual deployment's approved secret store; code and book records store references only.
- Do not scrape, reverse engineer, automate or reuse consumer ChatGPT/Claude sessions as unofficial APIs.
- Require explicit opt-in before sending book contents or personal data to a hosted provider.
- Default sensitive or offline work to local execution where supported.
- Enforce least privilege, operation allowlists, request size limits, timeouts, quotas, output validation and audit records.
- Treat model-generated tool calls as untrusted proposals; authorize each tool call independently.
- Pin provider SDK and adapter versions; record model version and availability observations.
- No provider is “unhackable”; use threat modeling, signed artifacts, checksums, backups and recovery tests.

## 7. Delivery plan — $0 initial sprint

### S1 — Documentation and contracts
- [x] Record provider access distinctions and no-cost posture.
- [ ] Add provider capability schema/fixtures and lifecycle states.
- [ ] Define a normalized request/result envelope for local and hosted model calls.
- [ ] Add cost gate: deny metered calls unless explicitly enabled and budgeted.

### S2 — Offline-first implementation
- [ ] Implement a deterministic mock adapter for contract tests.
- [ ] Implement provider registry lookup and capability-based routing without network calls.
- [ ] Add tests for unavailable model, unsupported device, quota exhaustion, invalid output and policy denial.
- [ ] Preserve all model output as untrusted until verification.

### S3 — Apple platform integration
- [ ] Add a separate Swift package/app target using Foundation Models where supported.
- [ ] Check model availability and readiness at runtime.
- [ ] Add an App Intents surface for a small allowlisted set of Agence read-only actions.
- [ ] Test offline behavior, data boundaries, cancellation and fallback.
- [ ] Do not claim Siri itself is an API or that all Apple devices support on-device inference.

### S4 — Optional hosted providers
- [ ] Add OpenAI and Anthropic adapters only after explicit credential setup and budget approval.
- [ ] Enforce zero-spend default, per-request budget ceilings and usage reporting.
- [ ] Keep ChatGPT Free and Claude Free as human review sources unless providers publish an authorized API route for those plans.
- [ ] Add Hugging Face hosted inference only after endpoint pricing, license and data-handling review.

## 8. Acceptance criteria

- Consumer chat access is never confused with API access.
- No paid request can occur with the default configuration.
- Apple model unavailability results in a clear, deterministic fallback.
- Hosted inference requires explicit user consent and a configured credential reference.
- Every result has provider provenance and a verification status.
- No secrets appear in source, fixtures, logs or book records.
- All adapters pass the conformance tests in Provider Adapter Contract 001.
- Documentation maturity remains L2 until implementation and test evidence are committed.

## 9. Official references

- Apple Foundation Models framework: https://developer.apple.com/documentation/foundationmodels
- Apple Foundation Models overview and model availability: https://developer.apple.com/foundation-models-framework
- Apple App Intents / Apple Intelligence: https://developer.apple.com/apple-intelligence/
- OpenAI API pricing: https://developers.openai.com/api/docs/pricing
- OpenAI API credits eligibility: https://developers.openai.com/api/docs/guides/chatgpt-api-credits
- Claude consumer plans: https://claude.com/pricing
- Claude API pricing and free-tier FAQ: https://platform.claude.com/docs/en/about-claude/pricing
- Hugging Face Hub documentation: https://huggingface.co/docs/hub/index
