import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const registrySchema = JSON.parse(readFileSync(new URL("../schemas/operation-registry/1.0.0.schema.json", import.meta.url), "utf8"));
const registryFixture = JSON.parse(readFileSync(new URL("../examples/operation-registry/proposed-docs-task-validate.json", import.meta.url), "utf8"));
const grantSchema = JSON.parse(readFileSync(new URL("../schemas/authorization/capability-grant/1.0.0.schema.json", import.meta.url), "utf8"));
const grantFixture = JSON.parse(readFileSync(new URL("../examples/authorization/capability-grant-test.json", import.meta.url), "utf8"));

const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validateRegistry = ajv.compile(registrySchema);
const validateGrant = ajv.compile(grantSchema);
let failures = 0;

function expect(validator, name, value, shouldBeValid) {
  const valid = validator(value);
  if (valid !== shouldBeValid) {
    failures += 1;
    console.error(`FAIL: ${name}`, shouldBeValid ? validator.errors : "unexpectedly validated");
  } else {
    console.log(`PASS: ${name}`);
  }
}

const reviewedLegacyMapping = {
  transport: "make",
  field: "operation_code",
  value: 7,
  mapping_version: "1.0.0",
  approved_by: "registry-owner",
  approved_at: "2026-12-09T20:00:00Z",
  evidence_ref: "https://example.invalid/evidence/mapping-review"
};

expect(validateRegistry, "proposed read-only operation fixture", registryFixture, true);
expect(validateRegistry, "unknown operation property", { ...registryFixture, unexpected: true }, false);
expect(validateRegistry, "invalid operation identifier", { ...registryFixture, operation_id: "Docs.Validate" }, false);
expect(validateRegistry, "empty required capabilities", { ...registryFixture, required_capabilities: [] }, false);
expect(validateRegistry, "duplicate capabilities", { ...registryFixture, required_capabilities: ["docs.task.validate", "docs.task.validate"] }, false);
expect(validateRegistry, "unsupported operation mode", { ...registryFixture, allowed_modes: ["production"] }, false);
expect(validateRegistry, "empty resource scope", { ...registryFixture, resource_scope: [] }, false);
expect(validateRegistry, "invalid schema URI", { ...registryFixture, input_schema: "not a URI" }, false);
expect(validateRegistry, "negative payload limit", { ...registryFixture, limits: { ...registryFixture.limits, max_payload_bytes: -1 } }, false);
expect(validateRegistry, "unknown nested idempotency property", { ...registryFixture, idempotency: { ...registryFixture.idempotency, bypass: true } }, false);
expect(validateRegistry, "missing idempotency duplicate behavior", { ...registryFixture, idempotency: { required: true, key_scope: "task" } }, false);
expect(validateRegistry, "invalid side-effect class", { ...registryFixture, side_effect_class: "unknown" }, false);
expect(validateRegistry, "missing evidence requirements", { ...registryFixture, evidence_requirements: [] }, false);
expect(validateRegistry, "explicitly reviewed legacy mapping shape", { ...registryFixture, legacy_mappings: [reviewedLegacyMapping] }, true);
const mappingWithoutApproval = { ...reviewedLegacyMapping };
delete mappingWithoutApproval.approved_by;
expect(validateRegistry, "legacy mapping requires approval evidence", { ...registryFixture, legacy_mappings: [mappingWithoutApproval] }, false);

expect(validateGrant, "non-authoritative scoped capability grant fixture", grantFixture, true);
expect(validateGrant, "grant rejects unknown properties", { ...grantFixture, bypass: true }, false);
expect(validateGrant, "grant requires principal identity", Object.fromEntries(Object.entries(grantFixture).filter(([key]) => key !== "principal_id")), false);
expect(validateGrant, "grant rejects unsupported mode", { ...grantFixture, mode: "production" }, false);
expect(validateGrant, "grant rejects wildcard resource identifier", { ...grantFixture, resource_id: "*" }, false);
expect(validateGrant, "grant requires evidence reference", Object.fromEntries(Object.entries(grantFixture).filter(([key]) => key !== "evidence_ref")), false);
expect(validateGrant, "revoked grant requires revocation evidence", { ...grantFixture, status: "revoked" }, false);
expect(validateGrant, "revoked grant with evidence is valid", { ...grantFixture, status: "revoked", revocation_ref: "https://example.invalid/evidence/revocation-001" }, true);
expect(validateGrant, "grant rejects malformed issue timestamp", { ...grantFixture, issued_at: "not-a-date" }, false);

const decisionSchema = JSON.parse(readFileSync(new URL("../schemas/authorization/decision-record/1.0.0.schema.json", import.meta.url), "utf8"));
const decisionFixture = JSON.parse(readFileSync(new URL("../examples/authorization/decision-record-test.json", import.meta.url), "utf8"));
const validateDecision = ajv.compile(decisionSchema);

expect(validateDecision, "non-authoritative decision record fixture", decisionFixture, true);
expect(validateDecision, "decision record rejects unknown properties", { ...decisionFixture, bypass: true }, false);
expect(validateDecision, "decision record requires request digest", Object.fromEntries(Object.entries(decisionFixture).filter(([key]) => key !== "request_digest")), false);
expect(validateDecision, "decision record requires exact resource ID", { ...decisionFixture, resource_id: "*" }, false);
expect(validateDecision, "decision record requires execution authorization false", { ...decisionFixture, execution_authorized: true }, false);
expect(validateDecision, "decision record rejects production status", { ...decisionFixture, decision_status: "active" }, false);
expect(validateDecision, "live mode is denied", { ...decisionFixture, mode: "live", decision: "deny", reason_code: "live_mode_blocked", decision_status: "proposed" }, true);
expect(validateDecision, "live mode cannot allow", { ...decisionFixture, mode: "live", decision: "allow", reason_code: "approved_scope_match", decision_status: "proposed" }, false);
expect(validateDecision, "decision record requires audit correlation", Object.fromEntries(Object.entries(decisionFixture).filter(([key]) => key !== "audit_correlation_id")), false);
expect(validateDecision, "decision record rejects duplicate grant IDs", { ...decisionFixture, grant_ids: ["GRANT-TEST-001", "GRANT-TEST-001"] }, false);




expect(validateRegistry, "whitespace-only operation description", { ...registryFixture, description: "   " }, false);
expect(validateRegistry, "whitespace-only resource scope", { ...registryFixture, resource_scope: ["   "] }, false);
expect(validateRegistry, "whitespace-only evidence requirement", { ...registryFixture, evidence_requirements: ["   "] }, false);
expect(validateRegistry, "invalid adapter identifier", { ...registryFixture, adapter_constraints: [{ adapter_id: " ", minimum_version: "1.0.0" }] }, false);
expect(validateRegistry, "negative legacy mapping value", { ...registryFixture, legacy_mappings: [{ ...reviewedLegacyMapping, value: -1 }] }, false);
expect(validateRegistry, "whitespace-only mapping approver", { ...registryFixture, legacy_mappings: [{ ...reviewedLegacyMapping, approved_by: "   " }] }, false);

const auditSchema = JSON.parse(readFileSync(new URL("../schemas/authorization/audit-event/1.0.0.schema.json", import.meta.url), "utf8"));
const auditFixture = JSON.parse(readFileSync(new URL("../examples/authorization/audit-event-test.json", import.meta.url), "utf8"));
const validateAudit = ajv.compile(auditSchema);

expect(validateAudit, "non-authoritative authorization audit event fixture", auditFixture, true);
expect(validateAudit, "audit event rejects execution authorization", { ...auditFixture, execution_authorized: true }, false);
expect(validateAudit, "audit event rejects live allow", { ...auditFixture, mode: "live", decision: "allow", reason_code: "approved_scope_match", decision_status: "proposed" }, false);
expect(validateAudit, "audit event requires request digest", Object.fromEntries(Object.entries(auditFixture).filter(([key]) => key !== "request_digest")), false);
expect(validateAudit, "audit event rejects duplicate grant IDs", { ...auditFixture, grant_ids: ["GRANT-1", "GRANT-1"] }, false);

if (failures > 0) {
  console.error(`${failures} schema validation case(s) failed.`);
  process.exitCode = 1;
} else {
  console.log("All operation registry, capability grant, decision-record, and audit-event schema cases passed.");
}
