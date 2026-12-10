import test from "node:test";
import assert from "node:assert/strict";
import { validateAgentDefinition } from "../../src/agents/validate-agent-definition.mjs";
import fixture from "../../examples/agent-swarm/research-agent-definition.json" with { type: "json" };

test("accepts the proposed research agent definition", () => {
  assert.equal(validateAgentDefinition(fixture).valid, true);
});

test("rejects wildcard capability grants", () => {
  const definition = { ...fixture, allowed_capabilities: ["*"] };
  assert.ok(validateAgentDefinition(definition).errors.includes("invalid_allowed_capabilities"));
});

test("rejects capability listed as both allowed and denied", () => {
  const definition = { ...fixture, denied_capabilities: ["source.read"] };
  assert.ok(validateAgentDefinition(definition).errors.includes("capability_both_allowed_and_denied"));
});

test("rejects invalid version and unbounded timeout", () => {
  const definition = { ...fixture, role_version: "latest", max_timeout_seconds: 0 };
  const errors = validateAgentDefinition(definition).errors;
  assert.ok(errors.includes("invalid_role_version"));
  assert.ok(errors.includes("invalid_max_timeout_seconds"));
});
