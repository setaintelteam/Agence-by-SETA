import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(readFileSync(new URL("../schemas/release-manifest/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/release-manifest/release-candidate-synthetic-1.0.0.json", import.meta.url), "utf8"));
const validate = new Ajv2020({ allErrors: true, strict: true }).compile(schema);

test("synthetic candidate manifest is valid", () => assert.equal(validate(fixture), true));
test("rejects unknown fields including credential material", () => {
  assert.equal(validate({ ...fixture, api_token: "synthetic-secret" }), false);
  assert.equal(validate({ ...fixture, signing_private_key: "synthetic-secret" }), false);
});
test("rejects invalid source commit and digest", () => {
  assert.equal(validate({ ...fixture, source_commit: "main" }), false);
  const artifacts = fixture.artifacts.map((a, i) => i ? a : { ...a, sha256: "not-a-digest" });
  assert.equal(validate({ ...fixture, artifacts }), false);
});
test("rejects unsupported platforms and missing artifact provenance", () => {
  const artifacts = fixture.artifacts.map((a, i) => i ? a : { ...a, platform: "unknown" });
  assert.equal(validate({ ...fixture, artifacts }), false);
  const incomplete = fixture.artifacts.map((a, i) => i ? a : Object.fromEntries(Object.entries(a).filter(([k]) => k !== "sha256")));
  assert.equal(validate({ ...fixture, artifacts: incomplete }), false);
});
test("production publication cannot be authorized by manifest", () => {
  assert.equal(validate({ ...fixture, approval: { mode: "human_approval_required", production_promotion_authorized: true } }), false);
});
test("rejects unsafe filenames and invalid version strings", () => {
  const artifacts = fixture.artifacts.map((a, i) => i ? a : { ...a, filename: "../secret" });
  assert.equal(validate({ ...fixture, artifacts }), false);
  assert.equal(validate({ ...fixture, release_version: "latest" }), false);
});
