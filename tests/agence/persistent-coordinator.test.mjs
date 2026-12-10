import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAppendOnlyJsonlStore } from "../../src/ledger/append-only-jsonl-store.mjs";
import { createDispatcher } from "../../src/agence/dispatcher.mjs";
import { createAdapterContractRegistry } from "../../src/agence/adapter-contract.mjs";
import { createPersistentTaskCoordinator } from "../../src/agence/persistent-coordinator.mjs";

const fixture = {
  envelope_version: "1.0.0",
  task_id: "WAVE2-TASK-001",
  task_type: "seta.docs.validate",
  created_at: "2026-12-09T20:00:00-05:00",
  idempotency_key: "wave2-key-001",
  mode: "test",
  actor: { principal_id: "MEMBER-WAVE2-001", principal_type: "human" },
  authorization: { decision: "TEST_ONLY", scope: ["docs.validate"] },
  payload: { target: "docs/index.md", operation: "validate" },
  correlation_id: "WAVE2-CORRELATION-001"
};

async function harness(run, { terminalWriteFails = false } = {}) {
  const directory = await mkdtemp(join(tmpdir(), "agence-wave2-"));
  try {
    const store = createAppendOnlyJsonlStore({ filePath: join(directory, "events.jsonl") });
    const adapter = {
      taskType: "seta.docs.validate",
      version: "1.2.0",
      requiredCapabilities: ["docs.validate"],
      supportedModes: ["test", "simulation"],
      async simulate(payload) { return { validated: payload.target }; }
    };
    const dispatcher = createDispatcher({ adapters: [adapter] });
    const registry = createAdapterContractRegistry();
    registry.register(adapter, { contractVersion: "1.0.0" });
    const auditStore = terminalWriteFails ? {
      append(record, options) {
        if (options.idempotencyKey.endsWith(":terminal")) throw new Error("simulated terminal write outage");
        return store.append(record, options);
      },
      getById: key => store.getById(key)
    } : store;
    const coordinator = createPersistentTaskCoordinator({ auditStore, dispatcher, adapterRegistry: registry });
    await run({ store, auditStore, dispatcher, registry, coordinator, adapter, directory });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test("persistent coordinator writes accepted and terminal events around dispatch", async () => {
  await harness(async ({ store, coordinator }) => {
    const result = await coordinator.submit(fixture, {
      authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "1.2.0"
    });
    assert.equal(result.status, "SUCCEEDED");
    assert.equal(result.persistence, "TERMINAL_EVENT_CONFIRMED");
    const events = await store.list();
    assert.deepEqual(events.map(event => event.record.event_type), [
      "agence.task.accepted", "agence.task.terminal"
    ]);
    assert.equal((await store.verifyChain()).valid, true);
  });
});

test("persistent idempotency replays terminal result without dispatching twice", async () => {
  await harness(async ({ store, registry, adapter }) => {
    let calls = 0;
    const counted = { ...adapter, async simulate(payload) { calls += 1; return { calls, target: payload.target }; } };
    const dispatcher = createDispatcher({ adapters: [counted] });
    const contracts = createAdapterContractRegistry();
    contracts.register(counted);
    const coordinator = createPersistentTaskCoordinator({ auditStore: store, dispatcher, adapterRegistry: contracts });
    const first = await coordinator.submit(fixture, { authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "1.2.0" });
    const second = await coordinator.submit(fixture, { authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "1.2.0" });
    assert.equal(first.status, "SUCCEEDED");
    assert.equal(second.replayed, true);
    assert.equal(second.output.calls, 1);
    assert.equal(calls, 1);
  });
});

test("persistent idempotency rejects same key with changed payload", async () => {
  await harness(async ({ coordinator }) => {
    await coordinator.submit(fixture, { authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "1.2.0" });
    const changed = { ...fixture, payload: { target: "different.md" } };
    const result = await coordinator.submit(changed, { authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "1.2.0" });
    assert.equal(result.status, "CONFLICT");
    assert.equal(result.error, "idempotency_key_payload_conflict");
  });
});

test("accepted event with a different fingerprint returns conflict and is not replayed", async () => {
  await harness(async ({ store, coordinator, adapter }) => {
    const key = "task:MEMBER-WAVE2-001:wave2-key-001:accepted";
    const fingerprint = "deliberately-existing-claim";
    await store.append({
      event_type: "agence.task.accepted",
      task_id: fixture.task_id,
      request_fingerprint: fingerprint
    }, { idempotencyKey: key });
    const result = await coordinator.submit(fixture, {
      authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "1.2.0"
    });
    assert.equal(result.status, "CONFLICT");
    assert.equal(result.error, "idempotency_key_payload_conflict");
  });
});

test("matching accepted event without terminal record returns indeterminate, not redispatch", async () => {
  await harness(async ({ store, adapter, registry }) => {
    let calls = 0;
    const counted = { ...adapter, async simulate() { calls += 1; return {}; } };
    const dispatcher = createDispatcher({ adapters: [counted] });
    const contracts = createAdapterContractRegistry();
    contracts.register(counted);
    const coordinator = createPersistentTaskCoordinator({ auditStore: store, dispatcher, adapterRegistry: contracts });
    // Reserve once using a store wrapper that fails after accepted write.
    const interruptedStore = {
      append(record, options) {
        if (options.idempotencyKey.endsWith(":terminal")) throw new Error("interrupted");
        return store.append(record, options);
      },
      getById: key => store.getById(key)
    };
    const interrupted = createPersistentTaskCoordinator({ auditStore: interruptedStore, dispatcher, adapterRegistry: contracts });
    const first = await interrupted.submit(fixture, { authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "1.2.0" });
    assert.equal(first.status, "INDETERMINATE");
    assert.equal(first.execution, "UNKNOWN");
    assert.equal(calls, 1);
    const retry = await coordinator.submit(fixture, { authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "1.2.0" });
    assert.equal(retry.status, "INDETERMINATE");
    assert.equal(calls, 1);
  });
});

test("terminal event persistence failure returns the dispatch result as indeterminate", async () => {
  await harness(async ({ coordinator }) => {
    const result = await coordinator.submit(fixture, {
      authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "1.2.0"
    });
    assert.equal(result.status, "INDETERMINATE");
    assert.equal(result.execution, "UNKNOWN");
    assert.equal(result.error, "terminal_event_write_failed_after_dispatch");
    assert.equal(result.dispatch_result.status, "SUCCEEDED");
  }, { terminalWriteFails: true });
});

test("coordinator requires exact registered adapter version", async () => {
  await harness(async ({ coordinator }) => {
    const result = await coordinator.submit(fixture, {
      authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "9.9.9"
    });
    assert.equal(result.status, "REJECTED");
    assert.equal(result.error, "adapter_contract_version_not_registered");
  });
});

test("coordinator refuses caller identity mismatch before writing events", async () => {
  await harness(async ({ store, coordinator }) => {
    const result = await coordinator.submit(fixture, {
      authenticatedPrincipalId: "OTHER-MEMBER", adapterVersion: "1.2.0"
    });
    assert.equal(result.status, "REJECTED");
    assert.equal(result.error, "actor_authentication_mismatch");
    assert.equal((await store.list()).length, 0);
  });
});

test("coordinator rejects adapter contract metadata that differs from dispatcher", async () => {
  await harness(async ({ store, adapter }) => {
    const dispatcher = createDispatcher({ adapters: [adapter] });
    const registry = createAdapterContractRegistry();
    registry.register({ ...adapter, requiredCapabilities: ["docs.publish"] });
    const coordinator = createPersistentTaskCoordinator({ auditStore: store, dispatcher, adapterRegistry: registry });
    const result = await coordinator.submit(fixture, {
      authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "1.2.0"
    });
    assert.equal(result.status, "REJECTED");
    assert.equal(result.error, "adapter_contract_metadata_mismatch");
    assert.equal((await store.list()).length, 0);
  });
});

test("contract registry resolves exact contract version only", async () => {
  await harness(async ({ registry }) => {
    assert.ok(registry.resolve({ taskType: "seta.docs.validate", version: "1.2.0", contractVersion: "1.0.0" }));
    assert.equal(registry.resolve({ taskType: "seta.docs.validate", version: "1.2.0", contractVersion: "2.0.0" }), null);
  });
});

test("terminal event without an accepted claim is never replayed", async () => {
  await harness(async ({ store, coordinator }) => {
    await store.append({
      event_type: "agence.task.terminal",
      task_id: fixture.task_id,
      actor_id: "MEMBER-WAVE2-001",
      request_fingerprint: "orphaned",
      result: { status: "SUCCEEDED" }
    }, { idempotencyKey: "task:MEMBER-WAVE2-001:wave2-key-001:terminal" });
    const result = await coordinator.submit(fixture, {
      authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "1.2.0"
    });
    assert.equal(result.status, "INDETERMINATE");
    assert.equal(result.error, "terminal_event_without_matching_accepted_event");
    assert.equal(result.execution, "UNKNOWN");
  });
});

test("dispatcher exception is recorded as an unknown execution outcome", async () => {
  await harness(async ({ store, registry, dispatcher }) => {
    const uncertainDispatcher = {
      listAdapters: () => dispatcher.listAdapters(),
      async dispatch() { throw new Error("simulated interruption at dispatcher boundary"); }
    };
    const coordinator = createPersistentTaskCoordinator({
      auditStore: store,
      dispatcher: uncertainDispatcher,
      adapterRegistry: registry
    });
    const result = await coordinator.submit(fixture, {
      authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "1.2.0"
    });
    assert.equal(result.status, "INDETERMINATE");
    assert.equal(result.execution, "UNKNOWN");
    assert.equal(result.error.code, "dispatcher_exception");
    const terminal = await store.list();
    assert.equal(terminal.at(-1).record.result.status, "INDETERMINATE");
  });
});

test("persistent coordinator refuses simulation mode in the TEST_ONLY lane", async () => {
  await harness(async ({ store, coordinator }) => {
    const result = await coordinator.submit({ ...fixture, mode: "simulation" }, {
      authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "1.2.0"
    });
    assert.equal(result.status, "REJECTED");
    assert.equal(result.error, "test_only_mode_required");
    assert.equal((await store.list()).length, 0);
  });
});

test("persistent coordinator refuses APPROVED authorization in the TEST_ONLY lane", async () => {
  await harness(async ({ store, coordinator }) => {
    const result = await coordinator.submit({
      ...fixture,
      authorization: {
        decision: "APPROVED",
        scope: ["docs.validate"],
        approver: "TEST-APPROVER-001",
        approved_at: "2026-12-09T20:00:00-05:00",
        expires_at: "2026-12-10T20:00:00-05:00"
      }
    }, {
      authenticatedPrincipalId: "MEMBER-WAVE2-001", adapterVersion: "1.2.0"
    });
    assert.equal(result.status, "REJECTED");
    assert.equal(result.error, "test_only_authorization_required");
    assert.equal((await store.list()).length, 0);
  });
});
