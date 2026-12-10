import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync(new URL("../schemas/task-envelope/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/task-envelope/test-only-example.json", import.meta.url), "utf8"));

const ajv = new Ajv2020({ allErrors: true, strict: true, validateFormats: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);

const cases = [
  { name: "committed TEST_ONLY fixture", value: fixture, expectedValid: true },
  { name: "TEST_ONLY cannot use live mode", value: { ...fixture, mode: "live" }, expectedValid: false },
  { name: "DENY cannot use live mode", value: { ...fixture, mode: "live", authorization: { ...fixture.authorization, decision: "DENY" } }, expectedValid: false },
  { name: "unknown top-level properties are rejected", value: { ...fixture, unexpected: true }, expectedValid: false },
  { name: "impossible calendar dates are rejected", value: { ...fixture, created_at: "2026-02-30T20:00:00Z" }, expectedValid: false }
];

let failures = 0;
for (const item of cases) {
  const valid = validate(item.value);
  if (valid !== item.expectedValid) {
    failures += 1;
    console.error(`FAIL: ${item.name}`);
    console.error(JSON.stringify(validate.errors, null, 2));
  } else {
    console.log(`PASS: ${item.name}`);
  }
}
if (failures > 0) {
  console.error(`${failures} schema case(s) failed.`);
  process.exitCode = 1;
} else {
  console.log(`All ${cases.length} Draft 2020-12 schema cases passed (format assertion enabled).`);
}
