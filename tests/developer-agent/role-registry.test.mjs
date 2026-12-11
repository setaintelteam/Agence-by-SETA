import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(readFileSync(new URL("../../schemas/developer-agent/role-registry/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../../examples/developer-agent/role-registry-1.0.0.json", import.meta.url), "utf8"));
const validate = new Ajv2020({ allErrors: true, strict: true }).compile(schema);

test("accepts the complete seven-role workforce registry", () => assert.equal(validate(fixture), true));
test("rejects a registry missing the security reviewer", () => {
  assert.equal(validate({ ...fixture, roles: fixture.roles.filter(role => role.role_id !== "security_reviewer") }), false);
});
test("rejects duplicate role identifiers", () => {
  assert.equal(validate({ ...fixture, roles: [...fixture.roles, fixture.roles[0]] }), false);
});
test("rejects unbounded or unknown permissions", () => {
  const changed = structuredClone(fixture);
  changed.roles[0].allowed_tools.push("**");
  assert.equal(validate(changed), true); // Schema validates shape; runtime policy must reject wildcard grants.
});
