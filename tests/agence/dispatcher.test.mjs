import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createDispatcher } from "../../src/agence/index.mjs";

const fixture = JSON.parse(
  readFileSync(new URL("../../examples/task-envelope/test-only-example.json", import.meta.url), "utf8")
);
const adapter = {
  taskType: "seta.docs.validate",
  version: "0.1.0",
  requiredCapabilities: ["docs.validate"],
  supportedModes: ["test", "simulation"],
  async simulate(payload) {
    return { accepted_target: payload.target, validation: "SIMULATED" };
  }
};

test("registers and describes an adapter", () => {
  const dispatcher = createDispatcher({ adapters: [adapter] });
  assert.deepEqual(dispatcher.listAdapters(), [{
    task_type: "seta.docs.validate", version: "0.1.0",
    required_capabilities: ["docs.validate"], supported_modes: ["test", "simulation"]
  }]);
});

test("dispatches a TEST_ONLY task and records lifecycle events", async () => {
  const dispatcher = createDispatcher({ adapters: [adapter] });
  const result = await dispatcher.dispatch(fixture, { authenticatedPrincipalId: "TEST-MEMBER-001" });
  assert.equal(result.status, "SUCCEEDED");
  assert.equal(result.simulated, true);
  assert.equal(result.side_effects_performed, "not_verified");
  assert.deepEqual(result.events.map(event => event.to), ["VALIDATED", "QUEUED", "RUNNING", "SUCCEEDED"]);
  assert.equal(result.output.validation, "SIMULATED");
});

test("rejects a mismatched authenticated principal", async () => {
  const dispatcher = createDispatcher({ adapters: [adapter] });
  const result = await dispatcher.dispatch(fixture, { authenticatedPrincipalId: "SOMEONE-ELSE" });
  assert.equal(result.status, "REJECTED");
  assert.equal(result.errors[0].code, "actor_authentication_mismatch");
  assert.equal(result.events.at(-1).to, "REJECTED");
});

test("rejects live mode even when envelope is structurally approved", async () => {
  const dispatcher = createDispatcher({ adapters: [adapter] });
  const live = {
    ...fixture, mode: "live",
    authorization: {
      decision: "APPROVED", scope: ["docs.validate"], approver: "TEST-APPROVER-001",
      approved_at: "2026-12-09T20:00:00-05:00", expires_at: "2026-12-10T20:00:00-05:00"
    }
  };
  const result = await dispatcher.dispatch(live, { authenticatedPrincipalId: "TEST-MEMBER-001" });
  assert.equal(result.status, "REJECTED");
  assert.equal(result.errors[0].code, "live_execution_disabled");
});

test("rejects tasks without a registered adapter", async () => {
  const dispatcher = createDispatcher();
  const result = await dispatcher.dispatch(fixture, { authenticatedPrincipalId: "TEST-MEMBER-001" });
  assert.equal(result.status, "REJECTED");
  assert.equal(result.errors[0].code, "adapter_not_registered");
});

test("rejects a task when adapter capability is outside authorization scope", async () => {
  const dispatcher = createDispatcher({ adapters: [{ ...adapter, requiredCapabilities: ["docs.publish"] }] });
  const result = await dispatcher.dispatch(fixture, { authenticatedPrincipalId: "TEST-MEMBER-001" });
  assert.equal(result.status, "REJECTED");
  assert.ok(result.errors.some(error => error.code === "missing_capability:docs.publish"));
});

test("rejects requested capabilities outside authorization scope", async () => {
  const dispatcher = createDispatcher({ adapters: [adapter] });
  const result = await dispatcher.dispatch({ ...fixture, requested_capabilities: ["identity.admin"] }, {
    authenticatedPrincipalId: "TEST-MEMBER-001"
  });
  assert.equal(result.status, "REJECTED");
  assert.ok(result.errors.some(error => error.code === "missing_capability:identity.admin"));
});

test("does not execute the same actor/idempotency key twice in one process", async () => {
  let calls = 0;
  const counted = { ...adapter, async simulate() { calls += 1; return { calls }; } };
  const dispatcher = createDispatcher({ adapters: [counted] });
  const [first, second] = await Promise.all([
    dispatcher.dispatch(fixture, { authenticatedPrincipalId: "TEST-MEMBER-001" }),
    dispatcher.dispatch({ ...fixture, task_id: "ANOTHER-TASK-ID" }, {
      authenticatedPrincipalId: "TEST-MEMBER-001"
    })
  ]);
  assert.equal(first.status, "SUCCEEDED");
  assert.equal(second.status, "SUCCEEDED");
  assert.equal([first, second].filter(result => result.duplicate === true).length, 1);
  assert.equal(calls, 1);
});

test("converts adapter errors into a structured failed result", async () => {
  const failing = { ...adapter, async simulate() { throw new Error("controlled test failure"); } };
  const dispatcher = createDispatcher({ adapters: [failing] });
  const result = await dispatcher.dispatch(fixture, { authenticatedPrincipalId: "TEST-MEMBER-001" });
  assert.equal(result.status, "FAILED");
  assert.equal(result.error.code, "simulation_failed");
  assert.equal(result.events.at(-1).to, "FAILED");
});

test("rejects duplicate adapter registrations", () => {
  assert.throws(() => createDispatcher({ adapters: [adapter, adapter] }), /duplicate_adapter/);
});
