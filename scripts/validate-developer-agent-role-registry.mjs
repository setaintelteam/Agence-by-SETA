import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(readFileSync(new URL("../schemas/developer-agent/role-registry/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../examples/developer-agent/role-registry-1.0.0.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);
if (!validate(fixture)) {
  console.error("FAIL: workforce role registry", validate.errors);
  process.exit(1);
}
const duplicate = { ...fixture, roles: [...fixture.roles, fixture.roles[0]] };
if (validate(duplicate)) {
  console.error("FAIL: duplicate role identifiers were accepted");
  process.exit(1);
}
const missing = { ...fixture, roles: fixture.roles.filter(role => role.role_id !== "security_reviewer") };
if (validate(missing)) {
  console.error("FAIL: incomplete role registry was accepted");
  process.exit(1);
}
console.log("PASS: all seven roles are present and valid");
