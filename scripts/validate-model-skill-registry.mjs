import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const load = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));
const modelSchema = load("../schemas/model-registry/1.0.0.schema.json");
const skillSchema = load("../schemas/skill-registry/1.0.0.schema.json");
const modelFixture = load("../examples/model-registry/huggingface-metadata-only.json");
const skillFixture = load("../examples/skill-registry/sample-readonly-skill.json");
const validateModel = ajv.compile(modelSchema);
const validateSkill = ajv.compile(skillSchema);
let failures = 0;

function expect(name, validate, value, shouldPass) {
  const valid = validate(value);
  if (valid !== shouldPass) {
    failures += 1;
    console.error("FAIL:", name, validate.errors ?? "unexpected validation result");
  } else console.log("PASS:", name);
}

expect("metadata-only Hugging Face model fixture", validateModel, modelFixture, true);
expect("reject model approval without pinned revision/evaluation/license review", validateModel, {
  ...modelFixture, status: "approved"
}, false);
expect("reject unknown model runtime mode", validateModel, {
  ...modelFixture, runtime_mode: "magic-cloud"
}, false);
expect("read-only discovered skill fixture", validateSkill, skillFixture, true);
expect("reject approved skill with unassessed risk", validateSkill, {
  ...skillFixture, status: "approved", license: "MIT",
  risk_tier: "unassessed", sandbox_profile: "read_only",
  tests: { suite_id: "suite-1", status: "passed", report_ref: "report-1" },
  review: { reviewer: "reviewer-1", reviewed_at: "2026-12-12T00:00:00Z", permission_grant_ref: "grant-1" }
}, false);
expect("reject skill with undeclared manifest properties", validateSkill, {
  ...skillFixture, run_shell: true
}, false);

if (failures > 0) process.exit(1);
console.log("All model and skill registry schema cases passed.");
