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
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);

function expectValid(name, value) {
  if (!validate(value)) {
    console.error(`FAIL: ${name}`, validate.errors);
    process.exitCode = 1;
  } else {
    console.log(`PASS: ${name}`);
  }
}

function expectInvalid(name, value) {
  if (validate(value)) {
    console.error(`FAIL: ${name} unexpectedly validated`);
    process.exitCode = 1;
  } else {
    console.log(`PASS: ${name}`);
  }
}

expectValid("TEST_ONLY fixture", fixture);
expectInvalid("TEST_ONLY cannot use live mode", { ...fixture, mode: "live" });

const missingTaskId = { ...fixture };
delete missingTaskId.task_id;
expectInvalid("required task_id", missingTaskId);

expectInvalid("APPROVED requires approver and time bounds", {
  ...fixture,
  authorization: { decision: "APPROVED", scope: ["docs.validate"] }
});

expectInvalid("authorization scope cannot be empty", {
  ...fixture,
  authorization: { decision: "TEST_ONLY", scope: [] }
});

expectInvalid("malformed RFC 3339 date-time", {
  ...fixture,
  created_at: "not-a-date"
});

expectInvalid("authorization decision is required", {
  ...fixture,
  authorization: { scope: ["docs.validate"] }
});

expectValid("DENY permits test mode", {
  ...fixture,
  authorization: { decision: "DENY", scope: ["docs.validate"] },
  mode: "test"
});
expectInvalid("DENY cannot use live mode", {
  ...fixture,
  authorization: { decision: "DENY", scope: ["docs.validate"] },
  mode: "live"
});
expectValid("APPROVED with explicit approver and time bounds", {
  ...fixture,
  authorization: {
    decision: "APPROVED",
    scope: ["docs.validate"],
    approver: "human-reviewer-001",
    approved_at: "2026-12-12T18:00:00Z",
    expires_at: "2026-12-12T19:00:00Z"
  },
  mode: "live"
});

if (process.exitCode) process.exit(process.exitCode);
