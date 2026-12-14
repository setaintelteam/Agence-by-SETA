import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/developer-agent/task-envelope/1.0.0.schema.json");
const registry = readJson("../examples/developer-agent/role-registry-1.0.0.json");
const valid = readJson("../examples/developer-agent/task-envelope-valid-1.0.0.json");
const selfApproval = readJson("../examples/developer-agent/task-envelope-invalid-self-approval-1.0.0.json");
const toolEscalation = readJson("../examples/developer-agent/task-envelope-invalid-tool-escalation-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

function validateAgainstRole(task) {
  const role = registry.roles.find((entry) => entry.role_id === task.assigned_role);
  assert.ok(role, "assigned role must exist in the role registry");
  for (const tool of task.allowed_tools) {
    assert.ok(role.allowed_tools.includes(tool), `task tool is not permitted by role: ${tool}`);
  }
  for (const denied of role.denied_actions) {
    assert.ok(task.denied_actions.includes(denied), `task must preserve role denial: ${denied}`);
  }
  if (task.status === "accepted") {
    assert.notEqual(task.assigned_agent_id, task.reviewed_by, "implementer cannot review its own work");
    assert.notEqual(task.assigned_agent_id, task.accepted_by, "implementer cannot accept its own work");
  }
}

assert.equal(validate(valid), true, JSON.stringify(validate.errors));
assert.doesNotThrow(() => validateAgainstRole(valid));
assert.equal(validate(selfApproval), true, "self-approval is a semantic authorization rule, not a shape error");
assert.throws(() => validateAgainstRole(selfApproval), /cannot (review|accept) its own work/);
assert.equal(validate(toolEscalation), true, "role allowlist enforcement is semantic");
assert.throws(() => validateAgainstRole(toolEscalation), /task tool is not permitted by role/);
console.log("Developer-agent task envelope schema, role allowlists and independent acceptance checks passed.");
