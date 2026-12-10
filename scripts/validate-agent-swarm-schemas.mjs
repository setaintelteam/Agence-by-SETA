import { readFile } from "node:fs/promises";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { validateSwarmPlan } from "../src/agents/validate-swarm-plan.mjs";
import { validateAgentDefinition } from "../src/agents/validate-agent-definition.mjs";

const readJson = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
const [agentSchema, swarmSchema, delegationSchema, grantSchema, contextPacketSchema, auditEventSchema, schedulePlanSchema, agentFixture, swarmFixture, delegationFixture, roleCatalogue] = await Promise.all([
  readJson("../schemas/agent-definition/1.0.0.schema.json"),
  readJson("../schemas/agent-swarm/1.0.0.schema.json"),
  readJson("../schemas/agent-delegation/1.0.0.schema.json"),
  readJson("../schemas/agent-capability-grant/1.0.0.schema.json"),
  readJson("../schemas/agent-context-packet/1.0.0.schema.json"),
  readJson("../schemas/agent-audit-event/1.0.0.schema.json"),
  readJson("../schemas/agent-schedule-plan/1.0.0.schema.json"),
  readJson("../examples/agent-swarm/research-agent-definition.json"),
  readJson("../examples/agent-swarm/test-only-swarm-plan.json"),
  readJson("../examples/agent-swarm/test-only-delegation.json"),
  readJson("../examples/agent-swarm/agent-role-catalogue-0.1.0.json")
]);
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validateAgentSchema = ajv.compile(agentSchema);
const validateSwarm = ajv.compile(swarmSchema);
const validateDelegation = ajv.compile(delegationSchema);
ajv.compile(grantSchema);
ajv.compile(contextPacketSchema);
ajv.compile(auditEventSchema);
ajv.compile(schedulePlanSchema);
console.log("PASS capability grant, context packet, and audit event schema compilation");
let failed = false;
for (const [label, valid, errors] of [
  ["agent definition", validateAgentSchema(agentFixture), validateAgentSchema.errors],
  ["swarm plan", validateSwarm(swarmFixture), validateSwarm.errors],
  ["delegation envelope", validateDelegation(delegationFixture), validateDelegation.errors]
]) {
  if (!valid) {
    failed = true;
    console.error(`FAIL ${label}`, errors);
  } else {
    console.log(`PASS ${label}`);
  }
}
const roleIds = roleCatalogue.roles.map((role) => role.agent_type_id);
if (new Set(roleIds).size !== roleIds.length || roleIds.length !== 12) {
  failed = true;
  console.error("FAIL role catalogue must contain 12 unique agent_type_id values");
} else {
  console.log("PASS role catalogue: 12 unique roles");
}
const agentSemantic = validateAgentDefinition(agentFixture);
if (!agentSemantic.valid) {
  failed = true;
  console.error("FAIL agent definition semantic validation", agentSemantic.errors);
} else {
  console.log("PASS agent definition semantic validation");
}
const semantic = validateSwarmPlan(swarmFixture);
if (!semantic.valid) {
  failed = true;
  console.error("FAIL swarm semantic validation", semantic.errors);
} else {
  console.log("PASS swarm semantic validation");
}
if (failed) process.exitCode = 1;
