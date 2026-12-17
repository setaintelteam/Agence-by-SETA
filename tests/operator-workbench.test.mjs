import test from "node:test";
import assert from "node:assert/strict";
import { filterTasks, filterAuditEvents, summarizeTasks, inspectTask } from "../web/operator-workbench.mjs";

const tasks = [
  {task_id:"TASK-ALPHA",task_type:"docs.validate",status:"VALIDATED",received_at:"2026-12-17T00:00:00Z",execution_status:"NOT_DISPATCHED",storage:"ephemeral-memory"},
  {task_id:"TASK-BETA",task_type:"research.index",status:"RECEIVED",received_at:"2026-12-17T01:00:00Z",execution_status:"NOT_DISPATCHED",storage:"ephemeral-memory"},
  {task_id:"TASK-GAMMA",task_type:"docs.validate",status:"REJECTED",received_at:"2026-12-17T02:00:00Z",execution_status:"NOT_DISPATCHED",storage:"ephemeral-memory"}
];
const events = [
  {event_id:"TASK-ALPHA:1",task_id:"TASK-ALPHA",sequence:1,from:"RECEIVED",to:"VALIDATED",at:"2026-12-17T00:00:00Z",actor:"console.local",reason:"TEST_ONLY validation passed"},
  {event_id:"TASK-GAMMA:1",task_id:"TASK-GAMMA",sequence:1,from:"RECEIVED",to:"REJECTED",at:"2026-12-17T02:00:00Z",actor:"console.local",reason:"Schema invalid"}
];

test("task search matches identifier, type, status and execution boundary",()=>{
  assert.deepEqual(filterTasks(tasks,{query:"alpha"}).map(x=>x.task_id),["TASK-ALPHA"]);
  assert.equal(filterTasks(tasks,{query:"docs"}).length,2);
  assert.equal(filterTasks(tasks,{status:"RECEIVED"}).length,1);
  assert.equal(filterTasks(tasks,{query:"not_dispatched"}).length,3);
});
test("audit search covers task, actor, transition and reason",()=>{
  assert.equal(filterAuditEvents(events,"schema").length,1);
  assert.equal(filterAuditEvents(events,"validated").length,1);
  assert.equal(filterAuditEvents(events,"console.local").length,2);
  assert.equal(filterAuditEvents(events,"absent").length,0);
});
test("task summary counts statuses without implying execution",()=>{
  const summary=summarizeTasks(tasks);
  assert.equal(summary.total,3);
  assert.equal(summary.byStatus.VALIDATED,1);
  assert.equal(summary.byStatus.RECEIVED,1);
  assert.equal(summary.notDispatched,3);
});
test("task inspection returns an explicit safe display projection",()=>{
  const inspected=inspectTask({...tasks[0],envelope:{secret:"never-display"},events:[{sequence:1,from:"RECEIVED",to:"VALIDATED",at:"now",actor:"local",reason:"passed"}]});
  assert.equal(inspected.task_id,"TASK-ALPHA");
  assert.equal(inspected.events.length,1);
  assert.equal("envelope" in inspected,false);
  assert.equal(inspected.execution_status,"NOT_DISPATCHED");
});
