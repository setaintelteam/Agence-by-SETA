import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/funding-partner-directory/1.0.0.schema.json");
const fixture = readJson("../examples/funding/partner-directory-synthetic-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

export function validatePartnerDirectory(value) {
  const errors = [];
  if (!validate(value)) errors.push(...(validate.errors ?? []).map((error) => `${error.instancePath || "/"} ${error.message}`));
  const ids = new Set();
  for (const partner of value?.partners ?? []) {
    if (ids.has(partner.partner_id)) errors.push(`duplicate partner_id: ${partner.partner_id}`);
    ids.add(partner.partner_id);
    if (partner.contact_permission === "AUTHORIZED" && !partner.evidence?.some((item) => item.evidence_type === "WRITTEN_PERMISSION")) {
      errors.push(`${partner.partner_id}: authorized contact requires written-permission evidence`);
    }
    if (["DECLINED", "WITHDRAWN"].includes(partner.contact_permission) && ["INTRO_REQUESTED", "ENGAGED", "ACTIVE"].includes(partner.relationship_status)) {
      errors.push(`${partner.partner_id}: declined or withdrawn contact cannot be in an active outreach state`);
    }
  }
  return { valid: errors.length === 0, errors };
}

const result = validatePartnerDirectory(fixture);
assert.equal(result.valid, true, result.errors.join("\n"));
console.log("Funding partner directory schema and invariant checks passed.");
