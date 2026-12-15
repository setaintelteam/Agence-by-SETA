# VERA External Identity Provider Adapter — 001

**Status:** Interface contract draft; simulated only.

## Purpose

Keep external identity proofing providers replaceable. Provider adapters normalize validated assertions into a minimal internal result. They do not authenticate VERA passkeys, issue sessions, or decide workforce permissions.

## Adapter contract

Each adapter must expose:
- `provider_id` and `adapter_version`.
- `start_proofing(context)`: returns a provider redirect/transaction reference.
- `handle_callback(request)`: validates protocol response and returns a minimal proofing result.
- `health()`: reports availability without exposing member data.
- `revoke_or_disconnect(reference)`: handles supported lifecycle operations.

## Validation requirements

Validate issuer, audience/client identifier, signature using trusted published keys, state, nonce, redirect URI, expiry, and protocol-specific assurance claims. Reject unsigned, expired, replayed, mismatched, or unexpected responses. Never accept an arbitrary client-supplied claim as proof.

## Normalized result

Return only:
- provider identifier;
- opaque transaction/provenance reference;
- proofing outcome;
- assurance metadata actually asserted by the provider;
- issue and expiry timestamps;
- minimum approved attributes needed for the stated purpose.

Do not retain provider passwords, access tokens, refresh tokens, raw identity documents, or unnecessary attributes in the workforce profile. Secrets belong in a dedicated secret manager, never source control.

## Outage behavior

An adapter outage must not disable independent VERA authentication for accounts already enrolled under approved policy. It must not silently approve new identity proofing, lower assurance, or bypass eligibility checks. Show a clear unavailable state and preserve a retry path.

## Simulated adapter

The first prototype may return fixed synthetic outcomes in tests only. It must be named and visibly marked as simulated, accept no real callback, make no network calls, and never be presented as an ID.me or Login.gov integration.
