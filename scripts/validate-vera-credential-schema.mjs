import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { readFile } from "node:fs/promises";

const schemaUrl = new URL("../schemas/identity/vera-credential-record.schema.json", import.meta.url);
const schema = JSON.parse(await readFile(schemaUrl, "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

const valid = {
  schema_version: "1.0",
  credential_id: "vera_SYNTHETICcredential0001",
  account_ref: "acct_SYNTHETICaccount00001",
  credential_type: "webauthn",
  public_key: "SYNTHETIC_PUBLIC_KEY_MATERIAL_ONLY",
  algorithm: "webauthn-platform",
  status: "active",
  created_at: "2026-12-15T12:00:00Z",
  origin: "https://workforce.example.invalid",
  metadata: { display_label: "Synthetic test passkey", authenticator_attachment: "platform", user_verification_capable: true }
};

const cases = [
  ["valid public credential", valid, true],
  ["reject private key field", { ...valid, private_key: "NEVER_STORE_THIS" }, false],
  ["reject raw recovery secret field", { ...valid, recovery_secret: "NEVER_STORE_THIS" }, false],
  ["reject malformed credential id", { ...valid, credential_id: "bad" }, false],
  ["reject unsupported algorithm", { ...valid, algorithm: "SETA-UNREVIEWED-CIPHER" }, false],
  ["reject invalid status", { ...valid, status: "trusted" }, false],
  ["reject missing public key", (({ public_key, ...rest }) => rest)(valid), false]
];

let failures = 0;
for (const [name, record, expected] of cases) {
  const actual = validate(record);
  const passed = actual === expected;
  console.log(`${passed ? "PASS" : "FAIL"} ${name}`);
  if (!passed) {
    failures++;
    console.error(validate.errors);
  }
}
if (failures) process.exitCode = 1;
else console.log(`All ${cases.length} synthetic schema checks passed.`);
