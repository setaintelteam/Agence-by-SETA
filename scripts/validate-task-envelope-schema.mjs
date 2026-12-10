import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(
  readFileSync(new URL("../schemas/task-envelope/1.0.0.schema.json", import.meta.url), "utf8")
);
const fixture = JSON.parse(
  readFileSync(new URL("../examples/task-envelope/test-only-example.json", import.meta.url), "utf8")
);

const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

const approvedLive = {
  ...fixture,
  task_id: "SETA-TASK-APPROVED-LIVE-SCHEMA-ONLY",
  idempotency_key: "SETA-IDEMPOTENCY-APPROVED-LIVE-SCHEMA-ONLY",
  mode: "live",
  authorization: {
    decision: "APPROVED",
    scope: ["docs.validate"],
    approver: "TEST-APPROVER",
    approved_at: "2026-12-09T20:00:00Z",
    expires_at: "2026-12-10T20:00:00Z"
  }
};

const cases = [
  ["valid TEST_ONLY fixture", fixture, true],
  ["valid APPROVED live envelope structurally (not execution permission)", approvedLive, true],
  ["reject missing task_id", without(fixture, "task_id"), false],
  ["reject unknown top-level property", { ...fixture, surprise: true }, false],
  ["reject invalid task type", { ...fixture, task_type: "Bad Task Type" }, false],
  ["reject unsupported principal type", { ...fixture, actor: { ...fixture.actor, principal_type: "unknown" } }, false],
  ["reject TEST_ONLY with live mode", { ...fixture, mode: "live" }, false],
  ["reject DENY with live mode", { ...fixture, mode: "live", authorization: { ...fixture.authorization, decision: "DENY" } }, false],
  ["reject empty authorization scope", { ...fixture, authorization: { ...fixture.authorization, scope: [] } }, false],
  ["reject APPROVED without approver and time bounds", { ...fixture, authorization: { decision: "APPROVED", scope: ["docs.validate"] } }, false],
  ["reject impossible RFC 3339 calendar date", { ...fixture, created_at: "2026-02-31T20:00:00-05:00" }, false],
  ["reject duplicate capability entries", { ...fixture, requested_capabilities: ["docs.validate", "docs.validate"] }, false]
];

function without(value, key) {
  const copy = { ...value };
  delete copy[key];
  return copy;
}

let failures = 0;
for (const [name, value, expected] of cases) {
  const valid = validate(value);
  if (valid === expected) {
    console.log(`PASS: ${name}`);
  } else {
    failures += 1;
    console.error(`FAIL: ${name}`, validate.errors ?? []);
  }
}

console.log(`Schema validation: ${cases.length - failures}/${cases.length} cases passed.`);
if (failures > 0) process.exitCode = 1;
