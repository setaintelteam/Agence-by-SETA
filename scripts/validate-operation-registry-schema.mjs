import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync(new URL("../schemas/operation-registry/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/operation-registry/proposed-docs-task-validate.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);
let failures = 0;

function expectValid(name, value) {
  if (!validate(value)) {
    failures += 1;
    console.error(`FAIL: ${name}`, validate.errors);
  } else console.log(`PASS: ${name}`);
}

function expectInvalid(name, value) {
  if (validate(value)) {
    failures += 1;
    console.error(`FAIL: ${name} unexpectedly validated`);
  } else console.log(`PASS: ${name}`);
}

expectValid("proposed read-only fixture", fixture);
expectInvalid("unknown top-level property", { ...fixture, unexpected: true });
expectInvalid("invalid operation identifier", { ...fixture, operation_id: "Docs.Validate" });
expectInvalid("empty required capabilities", { ...fixture, required_capabilities: [] });
expectInvalid("duplicate capabilities", { ...fixture, required_capabilities: ["docs.task.validate", "docs.task.validate"] });
expectInvalid("unsupported mode", { ...fixture, allowed_modes: ["production"] });
expectInvalid("empty resource scope", { ...fixture, resource_scope: [] });
expectInvalid("invalid schema URI", { ...fixture, input_schema: "not a URI" });
expectInvalid("negative payload limit", { ...fixture, limits: { ...fixture.limits, max_payload_bytes: -1 } });
expectInvalid("unknown nested idempotency property", { ...fixture, idempotency: { ...fixture.idempotency, bypass: true } });
expectInvalid("missing idempotency duplicate behavior", { ...fixture, idempotency: { required: true, key_scope: "task" } });
expectInvalid("invalid side-effect class", { ...fixture, side_effect_class: "unknown" });
expectInvalid("missing evidence requirements", { ...fixture, evidence_requirements: [] });

if (failures > 0) {
  console.error(`${failures} operation-registry schema test(s) failed.`);
  process.exitCode = 1;
} else console.log("All operation-registry schema tests passed.");

const reviewedLegacyMapping = {
  transport: "make",
  field: "operation_code",
  value: 7,
  mapping_version: "1.0.0",
  approved_by: "registry-owner",
  approved_at: "2026-12-09T20:00:00Z",
  evidence_ref: "https://example.invalid/evidence/mapping-review"
};
expectValid("explicitly reviewed legacy mapping shape", {
  ...fixture,
  legacy_mappings: [reviewedLegacyMapping]
});
expectInvalid("legacy mapping requires approval evidence", {
  ...fixture,
  legacy_mappings: [{ ...reviewedLegacyMapping, approved_by: undefined }]
});
