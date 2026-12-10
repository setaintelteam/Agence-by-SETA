import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const ajv = new Ajv2020({ allErrors: true, strict: true });

function load(relativePath) {
  return JSON.parse(readFileSync(new URL(relativePath, import.meta.url), "utf8"));
}
function expectValid(validate, name, value) {
  if (!validate(value)) {
    console.error(`FAIL: ${name}`, validate.errors);
    process.exitCode = 1;
  } else console.log(`PASS: ${name}`);
}
function expectInvalid(validate, name, value) {
  if (validate(value)) {
    console.error(`FAIL: ${name} unexpectedly validated`);
    process.exitCode = 1;
  } else console.log(`PASS: ${name}`);
}

const schemaV1 = load("../schemas/task-envelope/1.0.0.schema.json");
const fixtureV1 = load("../examples/task-envelope/test-only-example.json");
const validateV1 = ajv.compile(schemaV1);
expectValid(validateV1, "Task Envelope 1.0.0 TEST_ONLY fixture", fixtureV1);
expectInvalid(validateV1, "1.0.0 TEST_ONLY cannot use live mode", { ...fixtureV1, mode: "live" });
const missingTaskId = { ...fixtureV1 };
delete missingTaskId.task_id;
expectInvalid(validateV1, "1.0.0 requires task_id", missingTaskId);
expectInvalid(validateV1, "1.0.0 APPROVED requires time-bounded metadata", {
  ...fixtureV1, authorization: { decision: "APPROVED", scope: ["docs.validate"] }
});
expectInvalid(validateV1, "1.0.0 rejects malformed date-time", { ...fixtureV1, created_at: "not-a-date" });

const schemaV11 = load("../schemas/task-envelope/1.1.0.schema.json");
const fixtureV11 = load("../examples/task-envelope/test-only-v1.1-example.json");
const validateV11 = ajv.compile(schemaV11);
expectValid(validateV11, "Task Envelope 1.1.0 classified TEST_ONLY fixture", fixtureV11);
const missingClass = { ...fixtureV11 };
delete missingClass.execution_classification;
expectInvalid(validateV11, "1.1.0 requires execution classification", missingClass);
expectInvalid(validateV11, "1.1.0 physical class requires evidence reference", {
  ...fixtureV11,
  execution_classification: { classification_version: "1.0.0", execution_class: "physical" }
});
expectInvalid(validateV11, "1.1.0 rejects unknown execution class", {
  ...fixtureV11,
  execution_classification: { classification_version: "1.0.0", execution_class: "accelerated" }
});

if (process.exitCode) process.exit(process.exitCode);
