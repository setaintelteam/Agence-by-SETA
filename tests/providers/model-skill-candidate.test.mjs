import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(await readFile(new URL("../../schemas/model-skill-candidate/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(await readFile(new URL("../../examples/model-skill-candidates/publisher-claim-quarantined-1.0.0.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

test("keeps publisher-reported skills quarantined and evaluation-only", () => {
  assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
  assert.equal(fixture.lifecycle_state, "quarantined");
  assert.equal(fixture.reuse_policy, "evaluation_only");
});

test("requires independent verification and human/license approval before approval", () => {
  const copy = structuredClone(fixture);
  copy.lifecycle_state = "approved";
  copy.human_review_status = "approved";
  copy.license.review_status = "reviewed_compatible";
  assert.equal(validate(copy), false);
  copy.evidence[0].verification_status = "independently_verified";
  assert.equal(validate(copy), true, JSON.stringify(validate.errors));
});

test("requires explicit rights approval before training reuse", () => {
  const copy = structuredClone(fixture);
  copy.reuse_policy = "training_candidate";
  assert.equal(validate(copy), false);
  copy.lifecycle_state = "approved";
  copy.human_review_status = "approved";
  copy.license.review_status = "reviewed_compatible";
  copy.training_data_rights = "approved";
  copy.evidence[0].verification_status = "independently_verified";
  assert.equal(validate(copy), true, JSON.stringify(validate.errors));
});
