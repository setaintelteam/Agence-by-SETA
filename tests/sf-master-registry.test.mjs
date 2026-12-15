import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { taskDigest, validateRegistryInvariants, summarizeRegistry, verifyAcceptanceReceipt } from "../src/governance/sf-master-registry.mjs";

const fixture = JSON.parse(readFileSync(new URL("../examples/sf-master/registry-synthetic-1.0.0.json", import.meta.url), "utf8"));

function acceptedTask(taskId = "sfmt-accepted-001", receiptId = "sfmr-accepted-001") {
  const task = {
    ...structuredClone(fixture.tasks[0]),
    task_id: taskId,
    status: "ACCEPTED",
    implementation_refs: ["commit:0123456789abcdef"],
    test_evidence: ["workflow:run-123:success"],
    review_evidence: ["review:independent:approved"]
  };
  const receipt = {
    receipt_id: receiptId,
    task_id: task.task_id,
    revision: task.revision,
    task_sha256: "",
    implementation_refs: task.implementation_refs,
    test_evidence: task.test_evidence,
    review_evidence: task.review_evidence,
    reviewer: "independent-test-reviewer",
    reviewed_at: "2026-12-14T12:00:00Z",
    outcome: "ACCEPTED"
  };
  receipt.task_sha256 = taskDigest(task);
  task.acceptance_receipt = receipt;
  return task;
}
test("counts only accepted task records", () => {
  const result = summarizeRegistry(fixture);
  assert.equal(result.total, 1);
  assert.equal(result.accepted, 0);
});
test("rejects duplicate task identifiers", () => {
  const copy = structuredClone(fixture);
  copy.tasks.push(structuredClone(copy.tasks[0]));
  assert.equal(validateRegistryInvariants(copy).valid, false);
});
test("rejects unresolved dependencies and cycles", () => {
  const missing = structuredClone(fixture);
  missing.tasks[0].dependencies = ["sfmt-not-found"];
  assert.equal(validateRegistryInvariants(missing).valid, false);
  const cycle = structuredClone(fixture);
  cycle.tasks[0].dependencies = ["sfmt-second-001"];
  cycle.tasks.push({ ...structuredClone(fixture.tasks[0]), task_id: "sfmt-second-001", dependencies: ["sfmt-synthetic-001"] });
  assert.equal(validateRegistryInvariants(cycle).valid, false);
});
test("verifies accepted receipt identity, digest and evidence", () => {
  const task = { ...structuredClone(fixture.tasks[0]), status: "ACCEPTED", implementation_refs: ["commit:abc"], test_evidence: ["test:pass"], review_evidence: ["review:approved"] };
  const receipt = { receipt_id: "sfmr-synthetic-001", task_id: task.task_id, revision: task.revision, task_sha256: "", implementation_refs: task.implementation_refs, test_evidence: task.test_evidence, review_evidence: task.review_evidence, reviewer: "independent-test-reviewer", reviewed_at: "2026-12-14T12:00:00Z", outcome: "ACCEPTED" };
  receipt.task_sha256 = taskDigest({ ...task, acceptance_receipt: undefined });
  task.acceptance_receipt = receipt;
  assert.equal(verifyAcceptanceReceipt(task).valid, true);
  assert.equal(validateRegistryInvariants({ schema_version: "1.0.0", registry_id: "sf-master-001", tasks: [task] }).valid, true);
  task.acceptance_receipt.task_sha256 = "0".repeat(64);
  assert.equal(verifyAcceptanceReceipt(task).valid, false);
});
test("rejects self-duplicate and self-superseding records", () => {
  const copy = structuredClone(fixture);
  copy.tasks[0].duplicate_of = copy.tasks[0].task_id;
  assert.equal(validateRegistryInvariants(copy).valid, false);
});

test("counts accepted tasks only when the full registry reconciles", () => {
  const accepted = acceptedTask();
  const validRegistry = { schema_version: "1.0.0", registry_id: "sf-master-001", tasks: [accepted] };
  const validSummary = summarizeRegistry(validRegistry);
  assert.equal(validSummary.accepted, 1);
  assert.equal(validSummary.reconciliation_valid, true);

  const invalidRegistry = structuredClone(validRegistry);
  invalidRegistry.tasks[0].acceptance_receipt.task_sha256 = "0".repeat(64);
  const invalidSummary = summarizeRegistry(invalidRegistry);
  assert.equal(invalidSummary.counts.ACCEPTED, 1);
  assert.equal(invalidSummary.accepted, 0);
  assert.equal(invalidSummary.reconciliation_valid, false);
});

test("rejects reused acceptance receipt IDs and excludes them from accepted totals", () => {
  const first = acceptedTask("sfmt-accepted-001", "sfmr-reused-001");
  const second = acceptedTask("sfmt-accepted-002", "sfmr-reused-001");
  const registry = { schema_version: "1.0.0", registry_id: "sf-master-001", tasks: [first, second] };
  const result = validateRegistryInvariants(registry);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("duplicate acceptance receipt_id")));
  assert.equal(summarizeRegistry(registry).accepted, 0);
});

test("does not count accepted records without a receipt identifier", () => {
  const task = acceptedTask();
  delete task.acceptance_receipt.receipt_id;
  const registry = { schema_version: "1.0.0", registry_id: "sf-master-001", tasks: [task] };
  assert.equal(verifyAcceptanceReceipt(task).valid, false);
  const summary = summarizeRegistry(registry);
  assert.equal(summary.counts.ACCEPTED, 1);
  assert.equal(summary.accepted, 0);
  assert.equal(summary.reconciliation_valid, false);
});
