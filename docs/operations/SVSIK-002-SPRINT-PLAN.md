# SVSIK-002 — Authentication Prototype Sprint

**Branch:** sprint/svsik-002-auth-prototype  
**Mode:** Test-only, synthetic fixtures, no new spending  
**Scope:** Contract definitions and schema-validation tooling

## Work items

1. Add Ajv-based validation for the VERA public credential schema.
2. Add synthetic positive and negative tests.
3. Define versioned authentication challenge/response requirements.
4. Define replaceable external identity-provider adapter contract.
5. Define VERA recovery states, quorum controls, and audit requirements.
6. Prepare CI integration and reproducible validation evidence.

## Safety boundaries

No real member records, identity documents, provider credentials, private keys, recovery codes, live provider callbacks, payments, or production deployment. No custom cryptographic primitive is implemented. No claim of secure authentication is made by schema validation alone.

## Exit criteria

- Schema validator exits nonzero on invalid fixtures.
- Automated tests cover valid records and secret-field rejection.
- Protocol documents define challenge binding, replay prevention, adapter validation, and recovery separation of duties.
- CI workflow is added only after repository workflow conventions and required permissions are inspected.
- Test execution evidence is recorded before claiming tests pass.

## Deferred

WebAuthn runtime implementation, real ID.me/Login.gov integrations, post-quantum library integration, production recovery service, and any live enrollment remain deferred pending protocol review, dependency selection, security assessment, and approval.
