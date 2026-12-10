import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createDispatcher } from "../../src/agence/index.mjs";

const fixture = JSON.parse(
  readFileSync(new URL("../../examples/task-envelope/test-only-example.json", import.meta.url), "utf8")
);
const descriptor = {
  contract_version: "1.0.0", adapter_id: "seta.docs.validator",
  task_type: "seta.docs.validate", version: "1.0.0",
  supported_modes: ["test", "simulation"], required_capabilities: ["docs.validate"],
  payload_schema: { type: "object" }, timeout_ms: 5000,
  cancellation: "cooperative", idempotency: "process-local"
};
const adapter = {
  descriptor,
  async simulate(invocation) {
    return { accepted_target: invocation.payload.target, validation: "SIMULATED" };
  }
};
const principal = {
  verified: true, subject: "TEST-MEMBER-001", issuer: "test-issuer",
  tokenId: "test-token-001", issuedAt: 1796860000, expiresAt: 1796946400,
  audience: "agence-test"
};
function testBoundaries({ subject = principal.subject, approvalPatch = {} } = {}) {
  return {
    identityBoundary: {
      async authenticate(credential) {
        if (credential !== "trusted-test-credential") {
          return { authenticated: false, principal: null };
        }
        return { authenticated: true, principal: { ...principal, subject } };
      }
    },
    async verifyApproval(_untrustedAuthorization, verifiedPrincipal, envelope) {
      return {
        verified: true,
        principal_id: verifiedPrincipal.subject,
        task_id: envelope.task_id,
        action: envelope.task_type,
        resource: envelope.payload.resource ?? envelope.task_type,
        scope: ["docs.validate"],
        expires_at: "2099-01-01T00:00:00.000Z",
        revoked: false,
        ...approvalPatch
      };
    }
  };
}
function makeDispatcher(options = {}) {
  return createDispatcher({ adapters: [adapter], ...testBoundaries(), ...options });
}
const credentials = { credential: "trusted-test-credential" };

test("registers and describes an adapter", () => {
  const dispatcher = makeDispatcher();
  assert.deepEqual(dispatcher.listAdapters(), [{
    adapter_id: "seta.docs.validator", task_type: "seta.docs.validate",
    version: "1.0.0", required_capabilities: ["docs.validate"],
    supported_modes: ["test", "simulation"], timeout_ms: 5000, contract_version: "1.0.0"
  }]);
});

test("dispatches only after trusted identity and approval verification", async () => {
  const dispatcher = makeDispatcher();
  const result = await dispatcher.dispatch(fixture, credentials);
  assert.equal(result.status, "SUCCEEDED");
  assert.equal(result.simulated, true);
  assert.equal(result.side_effects_performed, "not_verified");
  assert.deepEqual(result.events.map(event => event.to), ["VALIDATED", "QUEUED", "RUNNING", "SUCCEEDED"]);
  assert.equal(result.output.validation, "SIMULATED");
});

test("rejects missing credentials and caller-supplied identity alone", async () => {
  const dispatcher = makeDispatcher();
  const missing = await dispatcher.dispatch(fixture, {});
  assert.equal(missing.status, "REJECTED");
  assert.equal(missing.errors[0].code, "actor_authentication_mismatch");
  const legacy = await dispatcher.dispatch(fixture, { authenticatedPrincipalId: "TEST-MEMBER-001" });
  assert.equal(legacy.status, "REJECTED");
});

test("rejects an identity that does not match the envelope actor", async () => {
  const dispatcher = makeDispatcher(testBoundaries({ subject: "SOMEONE-ELSE" }));
  const result = await dispatcher.dispatch(fixture, credentials);
  assert.equal(result.status, "REJECTED");
  assert.equal(result.errors[0].code, "actor_authentication_mismatch");
});

test("rejects absent trusted identity or approval verifiers", async () => {
  const noIdentity = createDispatcher({ adapters: [adapter], verifyApproval: async () => ({ verified: true }) });
  const noApproval = createDispatcher({ adapters: [adapter], identityBoundary: testBoundaries().identityBoundary });
  assert.equal((await noIdentity.dispatch(fixture, credentials)).errors[0].code, "trusted_identity_boundary_unavailable");
  assert.equal((await noApproval.dispatch(fixture, credentials)).errors[0].code, "trusted_approval_verifier_unavailable");
});

test("rejects unverified approvals even if the task envelope says TEST_ONLY", async () => {
  const dispatcher = makeDispatcher({ verifyApproval: async () => ({ verified: false }) });
  const result = await dispatcher.dispatch(fixture, credentials);
  assert.equal(result.status, "REJECTED");
  assert.equal(result.errors[0].code, "approval_not_verified");
});

test("rejects approval binding, expiry, revocation, and scope failures", async t => {
  const cases = [
    [{ task_id: "OTHER-TASK" }, "approval_task_mismatch"],
    [{ principal_id: "OTHER-USER" }, "approval_principal_mismatch"],
    [{ expires_at: "2000-01-01T00:00:00.000Z" }, "approval_expired_or_invalid"],
    [{ revoked: true }, "approval_revoked"],
    [{ scope: ["docs.read"] }, "capability_out_of_scope"]
  ];
  for (const [approvalPatch, expected] of cases) {
    await t.test(expected, async () => {
      const dispatcher = makeDispatcher(testBoundaries({ approvalPatch }));
      const result = await dispatcher.dispatch(fixture, credentials);
      assert.equal(result.status, "REJECTED");
      assert.ok(result.errors.some(error => error.code === expected));
    });
  }
});

test("rejects live mode even if the envelope is structurally approved", async () => {
  const dispatcher = makeDispatcher();
  const live = { ...fixture, mode: "live" };
  const result = await dispatcher.dispatch(live, credentials);
  assert.equal(result.status, "REJECTED");
  assert.equal(result.errors[0].code, "live_execution_disabled");
});

test("rejects tasks without a registered adapter", async () => {
  const dispatcher = createDispatcher(testBoundaries());
  const result = await dispatcher.dispatch(fixture, credentials);
  assert.equal(result.status, "REJECTED");
  assert.equal(result.errors[0].code, "adapter_not_registered");
});

test("does not execute the same actor/idempotency key twice in one process", async () => {
  let calls = 0;
  const counted = { ...adapter, async simulate() { calls += 1; return { calls }; } };
  const dispatcher = createDispatcher({ adapters: [counted], ...testBoundaries() });
  const [first, second] = await Promise.all([
    dispatcher.dispatch(fixture, credentials),
    dispatcher.dispatch({ ...fixture, task_id: "ANOTHER-TASK-ID" }, credentials)
  ]);
  assert.equal(first.status, "SUCCEEDED");
  assert.equal(second.status, "SUCCEEDED");
  assert.equal([first, second].filter(result => result.duplicate === true).length, 1);
  assert.equal(calls, 1);
});

test("normalizes adapter handler failures without claiming external effects", async () => {
  const broken = { ...adapter, async simulate() { throw new Error("fixture handler failure"); } };
  const dispatcher = createDispatcher({ adapters: [broken], ...testBoundaries() });
  const result = await dispatcher.dispatch({ ...fixture, idempotency_key: "IDEMPOTENCY-FAILURE" }, credentials);
  assert.equal(result.status, "FAILED");
  assert.equal(result.error.code, "simulation_failed");
  assert.equal(result.error.message, "fixture handler failure");
  assert.equal(result.side_effects_performed, "not_verified");
});

test("rejects adapters without valid versioned descriptors at registration", () => {
  assert.throws(() => createDispatcher({
    adapters: [{ ...adapter, descriptor: { ...descriptor, supported_modes: ["live"] } }]
  }), /invalid_adapter_descriptor/);
  assert.throws(() => createDispatcher({
    adapters: [{ taskType: "legacy.adapter", simulate: async () => ({}) }]
  }), /invalid_adapter_descriptor/);
});

test("passes a normalized immutable invocation to the adapter", async () => {
  let received;
  const observing = { ...adapter, async simulate(invocation) {
    received = invocation;
    return { mode: invocation.mode, task: invocation.task_id };
  }};
  const dispatcher = createDispatcher({ adapters: [observing], ...testBoundaries() });
  const result = await dispatcher.dispatch({ ...fixture, idempotency_key: "IDEMPOTENCY-INVOCATION" }, credentials);
  assert.equal(result.status, "SUCCEEDED");
  assert.equal(received.invocation_version, "1.0.0");
  assert.equal(received.adapter_id, "seta.docs.validator");
  assert.equal(received.mode, "simulation");
  assert.equal(Number.isNaN(Date.parse(received.deadline_at)), false);
  assert.ok(Date.parse(received.deadline_at) > Date.now());
  assert.equal(Object.isFrozen(received), true);
  assert.equal(Object.isFrozen(received.payload), true);
  assert.equal(result.adapter_result.result_version, "1.0.0");
  assert.equal(result.adapter_result.side_effects, "not_claimed");
});

test("enforces the declared deadline cooperatively and records TIMED_OUT", async () => {
  const shortDescriptor = { ...descriptor, timeout_ms: 20 };
  const waiting = {
    descriptor: shortDescriptor,
    async simulate(invocation) {
      return await new Promise(resolve => {
        invocation.signal.addEventListener("abort", () => resolve({ observed_abort: true }), { once: true });
      });
    }
  };
  const dispatcher = createDispatcher({ adapters: [waiting], ...testBoundaries() });
  const result = await dispatcher.dispatch({ ...fixture, idempotency_key: "IDEMPOTENCY-TIMEOUT" }, credentials);
  assert.equal(result.status, "TIMED_OUT");
  assert.equal(result.events.at(-1).to, "TIMED_OUT");
  assert.equal(result.adapter_result.status, "TIMED_OUT");
  assert.equal(result.error.code, "adapter_timeout");
  assert.equal(result.handler_may_still_be_running, true);
});

test("caller cancellation aborts the adapter and records CANCELLED", async () => {
  const waiting = {
    descriptor,
    async simulate(invocation) {
      return await new Promise(resolve => {
        invocation.signal.addEventListener("abort", () => resolve({ observed_abort: true }), { once: true });
      });
    }
  };
  const dispatcher = createDispatcher({ adapters: [waiting], ...testBoundaries() });
  const controller = new AbortController();
  const pending = dispatcher.dispatch({ ...fixture, idempotency_key: "IDEMPOTENCY-CANCEL" }, {
    ...credentials, signal: controller.signal
  });
  setTimeout(() => controller.abort(), 10);
  const result = await pending;
  assert.equal(result.status, "CANCELLED");
  assert.equal(result.events.at(-1).to, "CANCELLED");
  assert.equal(result.adapter_result.status, "CANCELLED");
  assert.equal(result.error.code, "caller_cancelled");
});

test("already-aborted caller signal prevents adapter invocation", async () => {
  let calls = 0;
  const neverStart = { ...adapter, async simulate() { calls += 1; return {}; } };
  const dispatcher = createDispatcher({ adapters: [neverStart], ...testBoundaries() });
  const controller = new AbortController();
  controller.abort();
  const result = await dispatcher.dispatch({ ...fixture, idempotency_key: "IDEMPOTENCY-PRE-CANCEL" }, {
    ...credentials, signal: controller.signal
  });
  assert.equal(result.status, "CANCELLED");
  assert.equal(calls, 0);
});
