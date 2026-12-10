import { runDistributedSwarm } from "./distributed-executor.mjs";

/**
 * Compose the Sprint 010 admission boundary with the bounded swarm executor.
 * This entry point deliberately accepts only simulation/test tasks and an
 * explicitly identified fake provider. Admission and execution use separate
 * ledger namespaces so an admission claim cannot consume the executor claim.
 */
export async function runAgenceDryRun({
  tasks, admissionController, admissionGrants = ["read", "propose"],
  provider, checker, auditSink, ledger, maxConcurrentPerSwarm = 3,
  maxRetries = 0, timeoutMs = 5_000, signal
}) {
  if (!Array.isArray(tasks) || tasks.length === 0) throw new TypeError("tasks_required");
  if (!admissionController || typeof admissionController.admit !== "function" ||
      typeof admissionController.release !== "function") throw new TypeError("admission_controller_required");
  if (!provider || provider.mode !== "fake" || typeof provider.run !== "function") {
    throw new TypeError("dry_run_requires_explicit_fake_provider");
  }
  for (const task of tasks) {
    if (!["simulation", "test"].includes(task?.execution_mode)) {
      throw new TypeError("dry_run_execution_mode_required");
    }
  }

  const admitted = [];
  const admission = [];
  for (const task of tasks) {
    const result = await admissionController.admit({
      task, operation: "propose", grants: admissionGrants
    });
    admission.push({ task_id: task.task_id, admitted: result.admitted, code: result.code ?? null });
    if (result.admitted) admitted.push(task);
  }

  if (admitted.length === 0) {
    return { status: "blocked", mode: "dry_run", admission, execution: null,
      task_count: tasks.length, admitted_count: 0 };
  }

  // The shared event contract requires task_id on every event. The executor\n  // reconciliation event is run-scoped, so anchor it to the first admitted task.\n  const executionAuditSink = {\n    append: (event) => auditSink.append({ ...event, task_id: event.task_id ?? admitted[0].task_id })\n  };\n\n  let execution;\n  try {\n    execution = await runDistributedSwarm({\n      tasks: admitted, provider, checker, auditSink: executionAuditSink, ledger,
      maxConcurrentPerSwarm, maxRetries, timeoutMs, signal
    });
  } finally {
    for (const task of admitted) await admissionController.release(task.task_id);
  }

  const rejected = tasks.length - admitted.length;
  const status = rejected > 0 || execution.status !== "completed"
    ? (execution.status === "blocked" ? "blocked" : "partial")
    : "completed";
  return {
    status, mode: "dry_run", task_count: tasks.length,
    admitted_count: admitted.length, rejected_count: rejected,
    admission, execution, dispatch_authorized: false,
    paid_usage: false, production_dispatch: false, physical_gpu_claim: false
  };
}
