import test from "node:test";
import assert from "node:assert/strict";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { readFile } from "node:fs/promises";

const schema = JSON.parse(await readFile(new URL("../../schemas/identity/vera-credential-record.schema.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
const fixture = {
  schema_version: "1.0",
  credential_id: "vera_SYNTHETICcredential0001",
  account_ref: "acct_SYNTHETICaccount00001",
  credential_type: "webauthn",
  public_key: "SYNTHETIC_PUBLIC_KEY_MATERIAL_ONLY",
  algorithm: "webauthn-platform",
  status: "active",
  created_at: "2026-12-15T12:00:00Z",
  origin: "https://workforce.example.invalid"
};

test("accepts a synthetic public credential record", () => {
  assert.equal(validate(fixture), true);
});
test("rejects secret-bearing properties", () => {
  assert.equal(validate({ ...fixture, private_key: "secret" }), false);
  assert.equal(validate({ ...fixture, recovery_secret: "secret" }), false);
});
test("rejects malformed identifiers and unsupported algorithms", () => {
  assert.equal(validate({ ...fixture, credential_id: "x" }), false);
  assert.equal(validate({ ...fixture, algorithm: "custom-unreviewed" }), false);
});
test("rejects unknown properties", () => {
  assert.equal(validate({ ...fixture, government_id_number: "synthetic" }), false);
});
