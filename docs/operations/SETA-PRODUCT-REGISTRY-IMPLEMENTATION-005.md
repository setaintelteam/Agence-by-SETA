# SETA-005 — Unified Product Registry Implementation

- **Document ID:** SETA-PRODUCT-REGISTRY-IMPLEMENTATION-005
- **Version:** 1.0.0
- **Status:** Implemented in repository; validation and tests must be run in a local checkout before claiming runtime verification
- **Branch:** `research/human-canine-vitalistics-ark-online-001`
- **Scope:** Machine-readable catalog, schema, deterministic validator and automated tests

## 1. Deliverables

| Artifact | Purpose |
|---|---|
| `schemas/product-registry/1.0.0.schema.json` | JSON Schema contract for the registry and product records |
| `data/product-registry/registry-1.0.0.json` | Initial version-controlled catalog snapshot |
| `src/product-registry/validate.mjs` | Dependency-free Node.js validation implementation |
| `tests/product-registry/validate.test.mjs` | Automated tests for valid, invalid, duplicate and release-gate cases |

## 2. Initial registry decision

The initial registry is deliberately empty. No permanent Product IDs are allocated by this implementation. A test fixture exercises the record contract but is explicitly not a real catalog entry.

The first production catalog entry requires a named product steward, distinct product scope, approved family and class, a sequential ID allocation, and a reviewed record. Owner, license and brand-clearance states remain explicit and may be unresolved.

## 3. Validation rules implemented

- Registry schema version and registry ID format.
- UTC ISO timestamp format.
- Product ID family/class/sequence pattern and uniqueness.
- Controlled family, class, lifecycle, license and brand status values.
- Required descriptive, stewardship and ownership-status fields.
- Real ISO calendar dates.
- Optional version/model/repository fields have string-or-null types.
- Repository URLs must use HTTP or HTTPS.
- Evidence references and notes must be arrays of strings.
- RELEASED and SUPPORTED records require at least one evidence reference.

The JavaScript validator is dependency-free. The JSON Schema file is supplied as an interoperable contract; the validator does not claim full JSON Schema engine conformance or external schema validation.

## 4. Run locally

From the repository root with Node.js installed:

```sh
node src/product-registry/validate.mjs
node --test tests/product-registry/validate.test.mjs
```

A successful validator run prints the record count and schema version. A successful test run reports each passing test. These commands have not been represented as executed merely because the source files were committed.

## 5. Acceptance criteria

- [x] Versioned registry data file exists.
- [x] JSON Schema contract exists.
- [x] Deterministic validator source exists.
- [x] Automated test source covers valid and invalid cases.
- [x] Initial catalog avoids speculative product allocations.
- [x] README index links to the implementation.
- [ ] Execute validator and test suite in a repository checkout.
- [ ] Review schema using a standards-compliant JSON Schema validator.
- [ ] Assign the first real product ID after steward approval.

## 6. Security and governance

Do not place credentials, private keys, personal identity documents, customer data or confidential supplier details in the public registry. The registry is not an IP title instrument, product certification, release authorization or proof of trademark clearance.

No merge, main-branch write, deployment, manufacturing order or new spending is part of SETA-005.
