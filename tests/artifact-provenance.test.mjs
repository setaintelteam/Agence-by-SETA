import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(await readFile(new URL("../schemas/artifact-provenance/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(await readFile(new URL("../examples/artifact-provenance/provenance-synthetic-1.0.0.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

test("synthetic provenance record validates while explicitly unverified", () => {
  assert.equal(validate(fixture), true);
  assert.equal(fixture.builder.identity_status, "unverified");
  assert.equal(fixture.verification.review_status, "pending");
  assert.equal(fixture.publication_authorized, false);
});
test("rejects secret-bearing unknown properties", () => {
  assert.equal(validate({ ...fixture, signing_private_key: "not-a-real-key" }), false);
  assert.equal(validate({ ...fixture, api_token: "synthetic" }), false);
});
test("rejects malformed digest and source commit", () => {
  assert.equal(validate({ ...fixture, artifact_sha256: "bad" }), false);
  assert.equal(validate({ ...fixture, source_commit: "main" }), false);
});
test("rejects any publication authorization", () => {
  assert.equal(validate({ ...fixture, publication_authorized: true }), false);
});
test("rejects invalid timestamps and unsupported platform", () => {
  assert.equal(validate({ ...fixture, platform: "unknown" }), false);
  assert.equal(validate({ ...fixture, build: { ...fixture.build, started_at: "yesterday" } }), false);
});
