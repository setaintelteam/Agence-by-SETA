import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(
  readFileSync(new URL("../schemas/client-workspace/1.0.0.schema.json", import.meta.url), "utf8")
);
const fixture = JSON.parse(
  readFileSync(new URL("../examples/client-workspace/workspace-snapshot-synthetic-1.0.0.json", import.meta.url), "utf8")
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

expectValid("synthetic workspace snapshot", fixture);
const emptyWorkspace = { ...fixture, tasks: [] };
delete emptyWorkspace.capabilities;
expectValid("empty workspace", emptyWorkspace);
expectInvalid("required workspace_id", Object.fromEntries(
  Object.entries(fixture).filter(([key]) => key !== "workspace_id")
));
expectInvalid("unknown task lifecycle state", {
  ...fixture,
  tasks: [{ ...fixture.tasks[0], state: "RUNNING_WITH_PRIVILEGE" }]
});
expectInvalid("malformed RFC 3339 timestamp", {
  ...fixture,
  generated_at: "not-a-date"
});
expectInvalid("unbounded task collection", {
  ...fixture,
  tasks: Array.from({ length: 101 }, (_, index) => ({
    ...fixture.tasks[0], task_id: `synthetic-${index}`
  }))
});

const ids = fixture.tasks.map((task) => task.task_id);
if (new Set(ids).size !== ids.length) {
  console.error("FAIL: duplicate task IDs in synthetic fixture");
  process.exitCode = 1;
} else {
  console.log("PASS: synthetic fixture task IDs are unique");
}

if (process.exitCode) process.exit(process.exitCode);
