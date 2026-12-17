const text = value => String(value ?? "").toLocaleLowerCase();

export function filterTasks(tasks, { query = "", status = "all" } = {}) {
  const needle = text(query).trim();
  return tasks.filter(task => {
    if (status !== "all" && task.status !== status) return false;
    if (!needle) return true;
    return [task.task_id, task.task_type, task.status, task.received_at, task.execution_status]
      .some(value => text(value).includes(needle));
  });
}

export function filterAuditEvents(events, query = "") {
  const needle = text(query).trim();
  if (!needle) return [...events];
  return events.filter(event =>
    [event.event_id, event.task_id, event.from, event.to, event.at, event.actor, event.reason]
      .some(value => text(value).includes(needle))
  );
}

export function summarizeTasks(tasks) {
  const byStatus = Object.create(null);
  let notDispatched = 0;
  for (const task of tasks) {
    byStatus[task.status] = (byStatus[task.status] ?? 0) + 1;
    if (task.execution_status === "NOT_DISPATCHED") notDispatched += 1;
  }
  return { total: tasks.length, byStatus, notDispatched };
}

export function inspectTask(task) {
  if (!task || typeof task !== "object") return null;
  return {
    task_id: String(task.task_id ?? ""),
    task_type: String(task.task_type ?? ""),
    status: String(task.status ?? "UNKNOWN"),
    received_at: String(task.received_at ?? ""),
    execution_status: String(task.execution_status ?? "UNKNOWN"),
    storage: String(task.storage ?? "unknown"),
    events: Array.isArray(task.events) ? task.events.map(event => ({
      sequence: Number(event.sequence),
      from: String(event.from ?? ""),
      to: String(event.to ?? ""),
      at: String(event.at ?? ""),
      actor: String(event.actor ?? ""),
      reason: String(event.reason ?? "")
    })) : []
  };
}
