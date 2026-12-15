import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/funding-opportunity-register/1.0.0.schema.json");
const fixture = readJson("../examples/funding/opportunity-register-synthetic-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

function validateRegister(value) {
  const errors = [];
  if (!validate(value)) errors.push(...(validate.errors ?? []).map((error) => `${error.instancePath || "/"} ${error.message}`));
  const ids = new Set();
  for (const item of value?.opportunities ?? []) {
    if (ids.has(item.opportunity_id)) errors.push(`duplicate opportunity_id: ${item.opportunity_id}`);
    ids.add(item.opportunity_id);
    if (item.deadline_status === "UPCOMING" && !item.deadline_at) errors.push(`${item.opportunity_id}: upcoming deadline requires deadline_at`);
    if (item.deadline_status === "PASSED" && !item.deadline_at) errors.push(`${item.opportunity_id}: passed deadline requires deadline_at`);
    if (item.decision === "GO" && (item.fit_status !== "STRONG" || !["UPCOMING", "NO_FIXED_DEADLINE"].includes(item.deadline_status) || item.notice_status !== "OPEN" || item.verification_evidence.length === 0)) {
      errors.push(`${item.opportunity_id}: GO requires strong fit, open notice, verified deadline status, and evidence`);
    }
    if (item.notice_status === "CLOSED" && item.decision === "GO") errors.push(`${item.opportunity_id}: closed notice cannot have GO decision`);
  }
  return { valid: errors.length === 0, errors };
}

const result = validateRegister(fixture);
assert.equal(result.valid, true, result.errors.join("\n"));
const duplicate = structuredClone(fixture);
duplicate.opportunities.push(structuredClone(duplicate.opportunities[0]));
assert.equal(validateRegister(duplicate).valid, false);
const invalidGo = structuredClone(fixture);
invalidGo.opportunities[0].decision = "GO";
assert.equal(validateRegister(invalidGo).valid, false);
const noDeadline = structuredClone(fixture);
noDeadline.opportunities[0].deadline_status = "UPCOMING";
noDeadline.opportunities[0].deadline_at = null;
assert.equal(validateRegister(noDeadline).valid, false);
const badUrl = structuredClone(fixture);
badUrl.opportunities[0].official_url = "not-a-url";
assert.equal(validateRegister(badUrl).valid, false);
console.log("Funding opportunity register schema and invariant checks passed.");
