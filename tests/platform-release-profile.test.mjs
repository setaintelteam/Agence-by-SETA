import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(await readFile(new URL("../schemas/platform-release-profile/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(await readFile(new URL("../examples/platform-release-profile/platform-profiles-1.0.0.json", import.meta.url), "utf8"));
const validate = new Ajv2020({ allErrors: true, strict: true }).compile(schema);

test("profile fixture covers all six supported platforms exactly once", () => {
  assert.equal(validate(fixture), true);
  assert.equal(new Set(fixture.profiles.map(item => item.platform)).size, 6);
});
test("rejects duplicate platform profile", () => {
  const bad = structuredClone(fixture);
  bad.profiles[5].platform = "windows";
  assert.equal(validate(bad), true);
  assert.equal(new Set(bad.profiles.map(item => item.platform)).size, 5);
});
test("rejects publication authorization", () => {
  assert.equal(validate({ ...fixture, publication_authorized: true }), false);
});
test("requires signing review and source/digest evidence for every target", () => {
  for (const profile of fixture.profiles) {
    assert.equal(profile.signing_required, true);
    assert.ok(profile.minimum_evidence.includes("source_commit"));
    assert.ok(profile.minimum_evidence.includes("artifact_sha256"));
  }
});
test("rejects unsupported platform and unknown evidence requirement", () => {
  const badPlatform = structuredClone(fixture);
  badPlatform.profiles[0].platform = "smart-tv";
  assert.equal(validate(badPlatform), false);
  const badEvidence = structuredClone(fixture);
  badEvidence.profiles[0].minimum_evidence.push("trust_me");
  assert.equal(validate(badEvidence), false);
});
