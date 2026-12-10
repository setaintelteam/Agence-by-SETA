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

expectInvalid("impossible RFC 3339 calendar date", {
  ...fixture,
  created_at: "2026-02-31T20:00:00-05:00"
});

if (process.exitCode) process.exit(process.exitCode);
