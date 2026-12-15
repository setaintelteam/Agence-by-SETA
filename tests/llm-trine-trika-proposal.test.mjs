import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const fixture = readJson("../examples/llm/trine-trika-proposal-synthetic-0.1.0.json");
const schema = readJson("../schemas/llm/trine-trika-proposal/0.1.0.schema.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

test("LLM language proposal fixture is structurally valid and non-executable", () => {
  assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
  assert.equal(fixture.status, "proposal_only");
  assert.equal(fixture.execution_authorized, false);
  assert.equal(fixture.host_validation.status, "not_run");
});

test("LLM proposal source digest binds exact UTF-8 source text", () => {
  const digest = createHash("sha256").update(fixture.source.content, "utf8").digest("hex");
  assert.equal(fixture.source.sha256, `sha256:${digest}`);
});

test("LLM proposal schema rejects any execution authority", () => {
  assert.equal(validate({ ...fixture, execution_authorized: true }), false);
  assert.equal(validate({ ...fixture, status: "executable" }), false);
  assert.equal(validate({ ...fixture, privileged: true }), false);
});

test("LLM proposal schema rejects unregistered effects and malformed digests", () => {
  assert.equal(validate({ ...fixture, claimed_effects: ["host.escape"] }), false);
  assert.equal(validate({ ...fixture, source: { ...fixture.source, sha256: "not-a-digest" } }), false);
});
