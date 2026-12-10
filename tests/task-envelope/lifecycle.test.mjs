import test from "node:test";
import assert from "node:assert/strict";
import { canTransition, transitionTaskState } from "../../src/task-envelope/lifecycle.mjs";

const task = { task_id: "TASK-001", status: "RECEIVED", events: [] };
const event = { at: "2026-12-09T20:00:00-05:00", actor: "TEST-MEMBER-001", reason: "Envelope validation passed." };

test("allows the next valid lifecycle transition", () => {
  assert.equal(canTransition("RECEIVED", "VALIDATED"), true);
  const result = transitionTaskState(task, "VALIDATED", event);
  assert.equal(result.ok, true);
  assert.equal(result.task.status, "VALIDATED");
  assert.equal(result.task.events[0].sequence, 1);
});

test("rejects skipped transitions", () => {
  const result = transitionTaskState(task, "RUNNING", event);
  assert.deepEqual(result, { ok: false, error: "transition_not_permitted" });
});

test("terminal states cannot transition", () => {
  assert.equal(canTransition("SUCCEEDED", "RUNNING"), false);
  const result = transitionTaskState({ ...task, status: "SUCCEEDED" }, "RUNNING", event);
  assert.equal(result.ok, false);
});

test("does not mutate the original task", () => {
  const original = { ...task, events: [] };
  transitionTaskState(original, "VALIDATED", event);
  assert.equal(original.status, "RECEIVED");
  assert.equal(original.events.length, 0);
});

test("appends a sequenced event to existing history", () => {
  const existing = { ...task, status: "VALIDATED", events: [{ sequence: 1 }] };
  const result = transitionTaskState(existing, "QUEUED", event);
  assert.equal(result.task.events.length, 2);
  assert.equal(result.task.events[1].sequence, 2);
  assert.equal(result.task.events[1].from, "VALIDATED");
});

test("rejects missing actor or reason", () => {
  assert.equal(transitionTaskState(task, "VALIDATED", { ...event, actor: "" }).error, "event_actor_required");
  assert.equal(transitionTaskState(task, "VALIDATED", { ...event, reason: " " }).error, "event_reason_required");
});

test("rejects impossible event timestamps", () => {
  assert.equal(transitionTaskState(task, "VALIDATED", { ...event, at: "2026-02-31T20:00:00-05:00" }).error, "invalid_event_timestamp");
});

test("rejects unknown states", () => {
  assert.equal(transitionTaskState(task, "TELEPORTED", event).error, "unknown_next_state");
});

test("TIMED_OUT is a terminal state reachable from RUNNING", () => {
  assert.equal(canTransition("RUNNING", "TIMED_OUT"), true);
  assert.equal(canTransition("TIMED_OUT", "RUNNING"), false);
  const running = { ...task, status: "RUNNING", events: [] };
  const result = transitionTaskState(running, "TIMED_OUT", event);
  assert.equal(result.ok, true);
  assert.equal(result.task.status, "TIMED_OUT");
});
