import test from "node:test";
import assert from "node:assert/strict";
import { receiveApprovalTestEvent } from "../../src/adapters/sreek-os/approval-intake.mjs";
import { validateFvgpuRequest } from "../../src/adapters/fvgpu/request.mjs";

function memoryAuditStore() {
  const keys = new Set();
  const records = [];
  return {
    records,
    async append(record, { idempotencyKey }) {
      if (keys.has(idempotencyKey)) {
        const error = new Error("duplicate");
        error.code = "DUPLICATE_RECORD";
        throw error;
      }
      keys.add(idempotencyKey);
      records.push(structuredClone(record));
    }
  };
}

test("approval intake records only TEST_ONLY events and never grants authorization", async () => {
  const auditStore = memoryAuditStore();
  const result = await receiveApprovalTestEvent({
    decision: "TEST_ONLY", test_mode: true, command_id: "APP-TEST-1", approver_id: "APPROVER-TEST"
  }, { auditStore });
  assert.equal(result.status, 202);
  assert.equal(result.body.authorization_granted, false);
  assert.equal(result.body.execution, "NOT_EXECUTED");
  assert.equal(auditStore.records[0].status, "TEST_ONLY — NOT AUTHORIZED");
});

test("approval intake rejects non-test or incomplete payloads", async () => {
  const auditStore = memoryAuditStore();
  assert.equal((await receiveApprovalTestEvent({
    decision: "APPROVED", test_mode: true, command_id: "A", approver_id: "B"
  }, { auditStore })).status, 403);
  assert.equal((await receiveApprovalTestEvent({
    decision: "TEST_ONLY", test_mode: false, command_id: "A", approver_id: "B"
  }, { auditStore })).status, 403);
  assert.equal((await receiveApprovalTestEvent({
    decision: "TEST_ONLY", test_mode: true, command_id: "A"
  }, { auditStore })).status, 400);
  assert.equal(auditStore.records.length, 0);
});

test("approval intake rejects duplicate test event IDs", async () => {
  const auditStore = memoryAuditStore();
  const payload = { decision: "TEST_ONLY", test_mode: true, command_id: "APP-TEST-2", approver_id: "TESTER" };
  assert.equal((await receiveApprovalTestEvent(payload, { auditStore })).status, 202);
  assert.equal((await receiveApprovalTestEvent(payload, { auditStore })).status, 409);
});

test("FVGPU accepts simulation-only virtual GPU requests without allocating hardware", () => {
  const result = validateFvgpuRequest({
    action: "allocate", resource: "virtual_gpu", workload: "atlas_3d_render",
    device_class: "ios", target_fps: 120, quality: "ADQ-001",
    execution_mode: "simulation", physical_gpu_claim: false, test_mode: true
  });
  assert.equal(result.accepted, true);
  assert.equal(result.execution, "SIMULATION_REQUEST_ACCEPTED");
  assert.equal(result.physical_execution, false);
  assert.equal(result.allocation_performed, false);
  assert.equal(result.device_reserved, false);
});

test("FVGPU fails closed on live mode, physical claims, and missing test flag", () => {
  const base = {
    action: "allocate", resource: "virtual_gpu", workload: "atlas_3d_render",
    device_class: "ios", target_fps: 120, quality: "ADQ-001",
    execution_mode: "simulation", physical_gpu_claim: false, test_mode: true
  };
  for (const patch of [
    { execution_mode: "live" },
    { physical_gpu_claim: true },
    { test_mode: false },
    { resource: "physical_gpu" }
  ]) {
    const result = validateFvgpuRequest({ ...base, ...patch });
    assert.equal(result.accepted, false);
    assert.equal(result.execution, "NOT_EXECUTED");
  }
});
