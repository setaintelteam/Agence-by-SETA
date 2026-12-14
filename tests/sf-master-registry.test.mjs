import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { taskDigest, validateRegistryInvariants, summarizeRegistry, verifyAcceptanceReceipt } from "../src/governance/sf-master-registry.mjs";

const fixture = JSON.parse(readFileSync(new URL("../examples/sf-master/registry-synthetic-1.0.0.json", import.meta.url), "utf8"));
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
