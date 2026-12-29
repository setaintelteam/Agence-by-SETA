import test from "node:test";
import assert from "node:assert/strict";
import Ajv from "ajv";
import { readFileSync } from "node:fs";

const schema = JSON.parse(readFileSync(new URL("../../specs/ish/mod-menu-artifact-model-1.0.0.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../../examples/ish/profile-draft-example.json", import.meta.url), "utf8"));
const ajv = new Ajv({ allErrors: true, strict: false });
const validate = ajv.compile(schema);

test("ISH artifact schema accepts the synthetic draft profile fixture", () => {
  assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
});

test("ISH artifact schema rejects unknown envelope properties", () => {
  assert.equal(validate({ ...fixture, elevated: true }), false);
  assert.ok(validate.errors.some(error => error.keyword === "additionalProperties"));
});

test("ISH artifact schema rejects unsupported artifact types", () => {
  assert.equal(validate({ ...fixture, artifact_type: "ish.cheat-loader" }), false);
  assert.ok(validate.errors.some(error => error.keyword === "enum"));
});

test("ISH artifact schema requires explicit scope and provenance", () => {
  const { scope, provenance, ...incomplete } = fixture;
  assert.equal(validate(incomplete), false);
  assert.ok(validate.errors.some(error => error.keyword === "required"));
});

test("ISH artifact schema limits lifecycle to declared states", () => {
  assert.equal(validate({ ...fixture, lifecycle: "executing" }), false);
  assert.ok(validate.errors.some(error => error.keyword === "enum"));
});

test("ISH module manifest exposes only the initial read-oriented modules", () => {
  const registry = JSON.parse(readFileSync(new URL("../../specs/ish/module-registry-1.0.0.json", import.meta.url), "utf8"));
  assert.equal(registry.product, "Intelligent Systems Hub");
  assert.equal(registry.target, "console");
  assert.equal(registry.global_controls.write_actions_enabled, false);
  assert.equal(registry.global_controls.external_game_integrations, false);
  assert.deepEqual(registry.modules.filter(item => item.initial_state === "enabled").map(item => item.module_id), ["overview", "integrity", "artifacts"]);
});

test("ISH module manifest explicitly excludes cheat and bypass capabilities", () => {
  const registry = JSON.parse(readFileSync(new URL("../../specs/ish/module-registry-1.0.0.json", import.meta.url), "utf8"));
  for (const capability of ["aimbot", "wallhack", "esp", "anti-cheat-bypass", "stealth-injection"]) {
    assert.ok(registry.prohibited_capabilities.includes(capability));
  }
});

test("ISH authorization policy is default-deny and server-enforced", () => {
  const policy = JSON.parse(readFileSync(new URL("../../specs/ish/authorization-policy-1.0.0.json", import.meta.url), "utf8"));
  assert.equal(policy.default_decision, "DENY");
  assert.equal(policy.unknown_action_decision, "DENY");
  assert.equal(policy.client_authority, "presentation-only");
  assert.ok(policy.grant_requirements.includes("server-side policy enforcement"));
  assert.equal(policy.production_authorization_available, false);
});
