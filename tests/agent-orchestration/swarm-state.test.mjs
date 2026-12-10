import test from "node:test";
import assert from "node:assert/strict";
import { isTerminalSwarmState, transitionSwarmState } from "../../src/agent-orchestration/swarm-state.mjs";

test("allows the normal task lifecycle", () => {
  assert.equal(transitionSwarmState("queued", "assigned").state, "assigned");
  assert.equal(transitionSwarmState("assigned", "running").state, "running");
  assert.equal(transitionSwarmState("running", "collecting").state, "collecting");
  assert.equal(transitionSwarmState("collecting", "checking", {resultsCollected:true}).state, "checking");
  assert.equal(transitionSwarmState("checking", "completed", {independentCheckPassed:true,evidenceComplete:true}).state, "completed");
});
test("prevents direct completion without independent checking and evidence", () => {
  assert.equal(transitionSwarmState("checking", "completed", {}).reason, "independent_check_and_evidence_required");
});
test("requires collection before checking", () => {
  assert.equal(transitionSwarmState("collecting", "checking", {}).reason, "results_not_collected");
});
test("requires a blocker record", () => {
  assert.equal(transitionSwarmState("running", "blocked", {}).reason, "blocker_record_required");
});
test("requires a cancellation reason", () => {
  assert.equal(transitionSwarmState("assigned", "cancelled", {}).reason, "cancellation_reason_required");
});
test("requires a failure code", () => {
  assert.equal(transitionSwarmState("running", "failed", {}).reason, "failure_code_required");
});
test("partial requires unresolved items", () => {
  assert.equal(transitionSwarmState("collecting", "partial", {}).reason, "partial_requires_unresolved_items");
  assert.equal(transitionSwarmState("collecting", "partial", {unresolvedItems:true}).state, "partial");
});
test("terminal states cannot be reopened", () => {
  assert.equal(isTerminalSwarmState("completed"), true);
  assert.equal(transitionSwarmState("completed", "running").reason, "terminal_state");
});
test("rejects unknown states and illegal transitions", () => {
  assert.equal(transitionSwarmState("queued", "completed").reason, "transition_not_allowed");
  assert.equal(transitionSwarmState("mystery", "running").reason, "unknown_state");
});
