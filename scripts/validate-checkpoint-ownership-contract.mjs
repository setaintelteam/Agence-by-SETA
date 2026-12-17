import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync(new URL("../schemas/checkpoint-lock-owner/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/checkpoint-lock-owner/valid-owner.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);

function expectValid(name, value) {
  if (!validate(value)) {
    console.error(`FAIL: ${name}`, validate.errors);
    process.exitCode = 1;
  } else console.log(`PASS: ${name}`);
}
function expectInvalid(name, value) {
  if (validate(value)) {
    console.error(`FAIL: ${name} unexpectedly validated`);
    process.exitCode = 1;
  } else console.log(`PASS: ${name}`);
}

expectValid("synthetic checkpoint owner fixture", fixture);
expectInvalid("malformed owner token", { ...fixture, owner_token: "not-a-uuid" });
expectInvalid("invalid process identifier", { ...fixture, process_id: 0 });
expectInvalid("missing hostname", { ...fixture, hostname: "" });
expectInvalid("invalid acquisition timestamp", { ...fixture, acquired_at: "not-a-date" });
expectInvalid("unsupported lock purpose", { ...fixture, purpose: "general" });
const extraProperty = { ...fixture, expires_at: "2026-12-18T12:00:00Z" };
expectInvalid("lease expiry is not part of v1 owner record", extraProperty);

if (process.exitCode) process.exit(process.exitCode);
