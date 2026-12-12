import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const definitions = [
  ["animal profile", "../schemas/saidr/animal-profile/1.0.0.schema.json", "../examples/saidrsads/animal-profile.valid.json", "../examples/saidrsads/animal-profile.invalid.json"],
  ["research session", "../schemas/saidr/research-session/1.0.0.schema.json", "../examples/saidrsads/research-session.valid.json", "../examples/saidrsads/research-session.invalid.json"],
  ["observation", "../schemas/saidr/observation/1.0.0.schema.json", "../examples/saidrsads/observation.valid.json", "../examples/saidrsads/observation.invalid.json"],
  ["welfare event", "../schemas/saidr/welfare-event/1.0.0.schema.json", "../examples/saidrsads/welfare-event.valid.json", "../examples/saidrsads/welfare-event.invalid.json"],
  ["defensive alert", "../schemas/sads/defensive-alert/1.0.0.schema.json", "../examples/saidrsads/defensive-alert.valid.json", "../examples/saidrsads/defensive-alert.invalid.json"]
];

const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
let failures = 0;

function load(path) {
  return JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
}

function check(name, validate, value, expected) {
  const valid = validate(value);
  if (valid !== expected) {
    failures += 1;
    console.error(`FAIL: ${name}`, expected ? validate.errors : "unexpectedly validated");
  } else {
    console.log(`PASS: ${name}`);
  }
}

for (const [name, schemaPath, validPath, invalidPath] of definitions) {
  const schema = load(schemaPath);
  const validFixture = load(validPath);
  const invalidFixture = load(invalidPath);
  const validate = ajv.compile(schema);
  check(`${name}: valid synthetic fixture`, validate, validFixture, true);
  check(`${name}: invalid synthetic fixture rejected`, validate, invalidFixture, false);
}

if (failures > 0) {
  console.error(`${failures} SAIDR/SADS schema case(s) failed.`);
  process.exitCode = 1;
} else {
  console.log("PASS: all five SAIDR/SADS schemas and ten synthetic fixture checks passed.");
}
