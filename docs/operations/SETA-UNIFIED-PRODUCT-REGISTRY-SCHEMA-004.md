# SETA Unified Product Registry Schema and Entry Template 004

- **Document ID:** SETA-UNIFIED-PRODUCT-REGISTRY-SCHEMA-004
- **Version:** 1.0.0
- **Status:** Proposed schema and blank template
- **Companion:** [SETA Unified Product Catalog and Registry Standard 004](../governance/SETA-UNIFIED-PRODUCT-CATALOG-REGISTRY-004.md)

## 1. Canonical record template

Copy and complete this template for each distinct product. Use `UNCONFIRMED` rather than guessing. Keep confidential evidence in access-controlled storage and reference it by opaque record ID.

```yaml
schema_version: "1.0.0"
registry_id: "REG-YYYY-NNNNN"
product:
  product_id: "SETA-FAMILY-CLASS-NNNN"
  name: "Product display name"
  family: "IZETA | IDETA | IDELTA | IDEV | CORE | OTHER"
  class: "HW | FW | SW | SVC | DEV | ACC | DOC"
  description: "Factual short description"
  lifecycle_state: "IDEA"
  owner_of_record: "UNCONFIRMED"
  product_steward: "ROLE_OR_TEAM"
  created_date: "YYYY-MM-DD"
  last_reviewed: "YYYY-MM-DD"
  current_release:
    version: "0.1.0-alpha.1"
    hardware_model: null
    hardware_revision: null
    firmware_release: null
  source:
    repository_url: null
    source_revision: null
  licensing:
    product_license: "PENDING REVIEW"
    brand_clearance: "PENDING REVIEW"
    ownership_evidence_ref: null
  compatibility:
    - target_product_id: "SETA-OTHER-CLASS-NNNN"
      target_version: "VERSION_OR_RANGE"
      relationship: "requires | supports | integrates-with | replaces | conflicts-with"
      verification: "planned | claimed | tested | verified | unsupported"
      evidence_ref: null
      limitations: []
  dependencies:
    - component_id: "EXT-NNNN"
      version: "VERSION"
      license: "LICENSE_IDENTIFIER"
  security:
    support_status: "NOT_ASSESSED"
    support_until: null
    security_review_ref: null
  evidence:
    requirements_ref: null
    design_ref: null
    test_report_ref: null
    release_approval_ref: null
  public_documentation_url: null
  notes: []
```

## 2. Field rules

- `schema_version` identifies this registry schema, not the product release.
- `registry_id` identifies a registry record/change context; `product_id` identifies the product.
- `product_id` is immutable and must never be recycled.
- `family` and `class` must use the controlled values in the companion standard.
- `lifecycle_state` must use one approved state from the companion standard.
- `owner_of_record` must identify a verified legal owner or remain UNCONFIRMED.
- `product_steward` identifies the accountable role/team, not necessarily the IP owner.
- Use ISO 8601 dates in YYYY-MM-DD form.
- Use semantic versions where appropriate; record platform-specific mappings if needed.
- Null means not yet supplied; it does not mean “none” or “not applicable.”
- Evidence references must resolve to controlled records; do not invent IDs.
- Compatibility must identify exact versions/models and its evidence state.
- Security status must not imply a review occurred unless a record supports it.

## 3. Change record template

```yaml
registry_change:
  registry_id: "REG-YYYY-NNNNN"
  product_id: "SETA-FAMILY-CLASS-NNNN"
  timestamp_utc: "YYYY-MM-DDThh:mm:ssZ"
  author_role: "ROLE"
  approver_role: "ROLE_OR_PENDING"
  reason: "Why the change is required"
  changes:
    - field: "product.lifecycle_state"
      previous: "IDEA"
      new: "SPECIFIED"
      evidence_ref: "CONTROLLED_EVIDENCE_ID"
```

## 4. Initial registry allocation policy

Do not bulk-allocate speculative product numbers. Allocate a Product ID when a product has:
- a distinct purpose and boundary;
- a named product steward;
- a defined family and class;
- a durable record that will be maintained.

Reserve numbers sequentially in one registry authority. If an allocation is abandoned, mark it withdrawn and never reuse it.

## 5. Data validation checklist

- [ ] Schema version is supported.
- [ ] Registry ID follows the documented pattern.
- [ ] Product ID follows the family/class/sequence pattern.
- [ ] Product ID is unique and immutable.
- [ ] Family and class are valid controlled values.
- [ ] Lifecycle state is valid.
- [ ] Owner status is verified or explicitly UNCONFIRMED.
- [ ] Steward is assigned.
- [ ] Dates are valid ISO dates.
- [ ] Version/model fields are not conflated.
- [ ] Compatibility entries specify exact target and evidence state.
- [ ] License and brand status are not overstated.
- [ ] Evidence references exist and are access-controlled.
- [ ] No credentials, private keys or personal sensitive data are included.

## 6. Example record status

No real product entry is pre-populated by this template. Examples in the companion standard are illustrative only. The first live record should be added only after the registry steward confirms the product scope and allocation.
