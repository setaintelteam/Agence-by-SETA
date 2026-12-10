import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const registry = JSON.parse(await readFile(new URL("../specs/agence/agent-registry-1.0.0.json", import.meta.url), "utf8"));
const schema = JSON.parse(await readFile(new URL("../schemas/agent-orchestration/1.0.0.schema.json", import.meta.url), "utf8"));

assert.equal(registry.registry_version, "1.0.0");
assert.equal(registry.swarms.length, 4);
assert.equal(registry.agents.filter((agent) => agent.kind === "lead").length, 12);
assert.equal(registry.agents.filter((agent) => agent.kind === "sub_agent").length, 36);
assert.equal(new Set(registry.agents.map((agent) => agent.id)).size, 48);
assert.equal(registry.agents.every((agent) => agent.runtime_status === "not_instantiated"), true);
assert.equal(registry.defaults.external_write, false);
assert.equal(registry.defaults.production_dispatch, false);
assert.equal(registry.defaults.make_activation, false);
assert.equal(registry.defaults.paid_usage, false);
assert.equal(registry.defaults.physical_gpu_claim, false);
assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");

for (const swarm of registry.swarms) {
  const leads = registry.agents.filter((agent) => agent.kind === "lead" && agent.swarm === swarm.id);
  const children = registry.agents.filter((agent) => agent.kind === "sub_agent" && agent.swarm === swarm.id);
  assert.equal(leads.length, 3, `Expected three leads in ${swarm.id}`);
  assert.equal(children.length, 9, `Expected nine sub-agents in ${swarm.id}`);
  for (const lead of leads) {
    assert.equal(lead.delegates_to.length, 3, `Expected three child roles for ${lead.id}`);
  }
}

process.stdout.write("Agent orchestration registry: 4 swarms, 12 leads, 36 sub-agents; safety defaults verified.\n");
