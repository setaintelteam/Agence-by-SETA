# Agence Bot MVP 001

**Status:** L3 — local source implementation; automated verification is pending until the repository test suite runs.  
**Target:** Agence by SETA / console.seta  
**Runtime:** Node.js 20+, built-in HTTP server and test runner  
**Cost posture:** No new dependency, API key, hosted model, paid service, or infrastructure.

## 1. Purpose

Agence Bot is the first local conversation interface for Agence by SETA. It establishes a stable request/response boundary that can later connect to an approved model provider and a controlled set of Agence tools.

## 2. Current behavior

The initial responder is deterministic and rule-based. It recognizes greetings, help, status, and questions about Agence. Unknown requests receive an explicit capability-boundary response.

The local endpoint is:

- `POST /v1/chat`
- Request: `{"message":"hello"}`
- Response includes `bot_id`, `bot_name`, `mode`, `intent`, `reply`, `generated_at`, `external_model_used`, `external_tools_used`, and `persistence`.

Example:

```sh
npm run console:dev
curl -sS http://127.0.0.1:8787/v1/chat \
  -H 'content-type: application/json' \
  -d '{"message":"help"}'
```

## 3. Explicit limitations

- `LOCAL_RULES_ONLY`: no generative model inference is implemented.
- No conversation history or durable memory is stored.
- No GitHub, filesystem, browser, email, finance, or other external tools are called.
- No user authentication or multi-user tenancy is implemented.
- The existing console binds to loopback (127.0.0.1) and is a local-development service, not a public deployment.
- The response's maturity label describes source implementation only; it is not evidence of a tested or deployed service.

## 4. Security and approval boundary

The bot is read-only. It cannot dispatch tasks, change repository contents, make purchases, contact people, or perform production actions. The existing console's local-only posture remains in force. No secrets belong in source code, prompts, fixtures, or logs.

## 5. Verification

Run the focused tests:

```sh
node --test tests/agence-bot/*.test.mjs
```

Run the full repository suite:

```sh
npm test
```

A passing local run or CI record must be captured before the bot is promoted to L4 (tested). Provider integration, memory, authentication, retrieval, and tool permissions each require separate contracts and acceptance tests.

## 6. Next engineering gates

1. Add a provider-neutral model adapter interface, with a deterministic fixture provider as the default.
2. Add provider selection and explicit OFFLINE/LOCAL/REMOTE states.
3. Add authenticated sessions and retention/deletion contracts before storing conversation history.
4. Add read-only retrieval tools with source citations and an allowlist.
5. Add human approval gates before any write-capable adapter.
6. Evaluate answer quality, refusal behavior, latency, and cost before enabling a paid model.

No API provider, model, token budget, hosting provider, subscription, or deployment is selected by this document.
