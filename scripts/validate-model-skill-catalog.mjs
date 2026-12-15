import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const base = new URL("../", import.meta.url);
const readJson = (path) => JSON.parse(readFileSync(new URL(path, base), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const modelSchema = readJson("schemas/model-catalog/1.0.0.schema.json");
const skillSchema = readJson("schemas/skill-registry/1.0.0.schema.json");
const modelFixture = readJson("examples/model-catalog/huggingface-metadata-only.json");
const skillFixture = readJson("examples/skill-registry/sample-reader.json");
const hfDiscoveryFixture = readJson("examples/huggingface-discovery/metadata-only-result-synthetic-1.0.0.json");
const validateModel = ajv.compile(modelSchema);
const validateSkill = ajv.compile(skillSchema);
let failures = 0;

function expect(validator, name, value, expected) {
  const actual = validator(value);
  if (actual !== expected) {
    failures += 1;
    console.error("FAIL:", name, expected ? validator.errors : "unexpectedly validated");
  } else console.log("PASS:", name);
}

expect(validateModel, "metadata-only Hugging Face model fixture", modelFixture, true);
expect(validateModel, "normalized Hub record with expanded metadata", hfDiscoveryFixture.records[0], true);
expect(validateModel, "reject approved model without pinned revision and reviewed license", { ...modelFixture, lifecycle_state: "approved" }, false);
expect(validateModel, "reject unsupported deployment mode", { ...modelFixture, deployment_mode: "automatic" }, false);
expect(validateModel, "reject missing task", { ...modelFixture, tasks: [] }, false);
expect(validateModel, "reject empty model revision", { ...modelFixture, revision: "" }, false);
expect(validateModel, "reject unknown modality", { ...modelFixture, modalities: ["telepathy"] }, false);
expect(validateModel, "reject malformed observation time", { ...modelFixture, observed_at: "yesterday" }, false);
expect(validateSkill, "quarantined metadata-only skill fixture", skillFixture, true);
expect(validateSkill, "reject unknown lifecycle state", { ...skillFixture, lifecycle_state: "trusted_forever" }, false);
expect(validateSkill, "reject unbounded runtime", { ...skillFixture, sandbox: { ...skillFixture.sandbox, max_runtime_seconds: 999999 } }, false);
expect(validateSkill, "reject undeclared network default", { ...skillFixture, sandbox: { ...skillFixture.sandbox, network_default: "open" } }, false);
expect(validateSkill, "reject wildcard network egress", { ...skillFixture, network_egress: ["*"] }, false);
expect(validateSkill, "reject unknown side-effect class", { ...skillFixture, side_effect_class: "superuser" }, false);
expect(validateSkill, "reject duplicate capability declarations", { ...skillFixture, requested_capabilities: ["book.read", "book.read"] }, false);

if (failures > 0) process.exit(1);
console.log("All model catalog and skill registry schema cases passed.");
