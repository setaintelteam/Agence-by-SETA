import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(readFileSync(new URL("../schemas/adapter-contract/1.0.0.schema.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);
const validContract = {
  contract_version: "1.0.0",
  task_type: "seta.docs.validate",
  adapter_version: "1.2.0",
  supported_modes: ["test", "simulation"],
  required_capabilities: ["docs.validate"]
};
const cases = [
  ["valid exact-version adapter contract", validContract, true],
  ["unknown top-level property rejected", { ...validContract, bypass: true }, false],
  ["unsupported live mode rejected", { ...validContract, supported_modes: ["live"] }, false],
  ["duplicate supported modes rejected", { ...validContract, supported_modes: ["test", "test"] }, false],
  ["malformed adapter version rejected", { ...validContract, adapter_version: "v1" }, false],
  ["wrong contract version rejected", { ...validContract, contract_version: "2.0.0" }, false],
  ["empty capability rejected", { ...validContract, required_capabilities: [""] }, false]
];
let failures = 0;
for (const [name, value, expected] of cases) {
  const actual = Boolean(validate(value));
  if (actual !== expected) {
    failures += 1;
    console.error(`FAIL: ${name}`, validate.errors ?? []);
  } else {
    console.log(`PASS: ${name}`);
  }
}
if (failures) {
  console.error(`${failures} adapter contract schema case(s) failed.`);
  process.exitCode = 1;
} else {
  console.log("All adapter contract schema cases passed.");
}
