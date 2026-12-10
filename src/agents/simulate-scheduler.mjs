const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

/** Deterministic dependency scheduler. Produces a plan only; it never executes tasks. */
export function simulateScheduler(tasks, policy = {}) {
  const errors = [];
  const maxTasks = policy.maxTasks ?? 64;
  const maxBudget = policy.maxBudgetUnits ?? 100;
  if (!Array.isArray(tasks) || tasks.length === 0 || tasks.length > maxTasks) {
    return { valid: false, errors: ["task_list_missing_or_over_limit"], schedule: [], dispatch_authorized: false, execution_class: "simulation" };
  }
  const byId = new Map();
  for (const [index, task] of tasks.entries()) {
    if (!isRecord(task) || typeof task.task_id !== "string" || !task.task_id || byId.has(task.task_id)) errors.push(`task_${index}_invalid_or_duplicate_id`);
    else byId.set(task.task_id, task);
    if (!Number.isInteger(task.budget_units) || task.budget_units < 1) errors.push(`task_${index}_invalid_budget`);
    if (!Array.isArray(task.depends_on)) errors.push(`task_${index}_dependencies_required`);
    if (task.execution_class !== "simulation") errors.push(`task_${index}_execution_class_not_simulation`);
  }
  const totalBudget = tasks.reduce((sum, task) => sum + (Number.isInteger(task?.budget_units) && task.budget_units > 0 ? task.budget_units : 0), 0);
  if (totalBudget > maxBudget) errors.push("aggregate_budget_exceeded");
  for (const task of byId.values()) {
    for (const dependency of task.depends_on ?? []) {
      if (!byId.has(dependency)) errors.push(`task_${task.task_id}_unknown_dependency_${dependency}`);
      if (dependency === task.task_id) errors.push(`task_${task.task_id}_self_dependency`);
    }
  }
  if (errors.length) return { valid: false, errors, schedule: [], total_budget_units: totalBudget, dispatch_authorized: false, execution_class: "simulation" };

  const pending = new Set(byId.keys());
  const completed = new Set();
  const schedule = [];
  while (pending.size) {
    const ready = [...pending].filter((id) => byId.get(id).depends_on.every((dep) => completed.has(dep))).sort();
    if (!ready.length) {
      errors.push("dependency_cycle_detected");
      break;
    }
    for (const id of ready) {
      const task = byId.get(id);
      const deadline = task.deadline_at === undefined ? null : Date.parse(task.deadline_at);
      if (task.deadline_at !== undefined && !Number.isFinite(deadline)) errors.push(`task_${id}_invalid_deadline`);
      schedule.push({ task_id: id, ordinal: schedule.length + 1, state: "planned", depends_on: [...task.depends_on].sort(), budget_units: task.budget_units, deadline_at: task.deadline_at ?? null });
      pending.delete(id);
      completed.add(id);
    }
  }
  return { valid: errors.length === 0, errors, schedule: errors.length ? [] : schedule, total_budget_units: totalBudget, dispatch_authorized: false, execution_class: "simulation", result_kind: "deterministic_plan_only" };
}
