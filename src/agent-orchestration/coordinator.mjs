import { validateAgentTask } from "./policy.mjs";

const SWARMS = new Set(["governance", "engineering", "validation", "systems"]);

export async function runAgentBatch({
  tasks,
  provider,
  checker,
  auditSink,
  maxConcurrentPerSwarm = 3
}) {
  if (!Array.isArray(tasks) || tasks.length === 0) throw new TypeError("tasks_required");
  if (!provider || typeof provider.run !== "function") throw new TypeError("provider_run_required");
  if (typeof checker !== "function") throw new TypeError("independent_checker_required");
  if (!auditSink || typeof auditSink.append !== "function") throw new TypeError("append_only_audit_sink_required");
  if (!Number.isInteger(maxConcurrentPerSwarm) || maxConcurrentPerSwarm < 1 || maxConcurrentPerSwarm > 3) {
    throw new RangeError("max_concurrent_per_swarm_must_be_1_to_3");
  }

  const ids = new Set();
  const idempotencyKeys = new Set();
  const counts = new Map();
  for (const task of tasks) {
    const validation = validateAgentTask(task);
    if (!validation.valid) throw new TypeError(`task_invalid:${task?.task_id ?? "unknown"}:${validation.errors.join(",")}`);
    if (!SWARMS.has(task.swarm_id)) throw new TypeError("unknown_swarm");
    if (ids.has(task.task_id)) throw new TypeError("duplicate_task_id");
    if (idempotencyKeys.has(task.idempotency_key)) throw new TypeError("duplicate_idempotency_key");
    ids.add(task.task_id);
    idempotencyKeys.add(task.idempotency_key);
    counts.set(task.swarm_id, (counts.get(task.swarm_id) ?? 0) + 1);
  }
  for (const [swarm, count] of counts) {
    if (count > maxConcurrentPerSwarm) throw new RangeError(`swarm_concurrency_limit_exceeded:${swarm}`);
  }

  const results = await Promise.all(tasks.map(async (task) => {
    await auditSink.append({ type: "task.assigned", task_id: task.task_id, swarm_id: task.swarm_id, agent_role: task.agent_role });
    let providerResult;
    try {
      providerResult = await provider.run(task);
    } catch {
      providerResult = { status: "failed", error_code: "provider_threw", evidence_refs: [] };
    }
    await auditSink.append({
      type: "provider.result",
      task_id: task.task_id,
      provider: providerResult?.provider ?? provider.provider ?? "unknown",
      provider_status: providerResult?.status ?? "invalid"
    });

    if (providerResult?.task_id !== task.task_id || providerResult?.status !== "completed" ||
        typeof providerResult?.output_text !== "string" || !providerResult.output_text.trim() ||
        !Array.isArray(providerResult.evidence_refs) || providerResult.evidence_refs.length === 0) {
      return { task_id: task.task_id, status: providerResult?.status === "refused" ? "refused" : "failed",
        error_code: providerResult?.error_code ?? "provider_result_invalid", evidence_refs: providerResult?.evidence_refs ?? [] };
    }

    let check;
    try {
      check = await checker({ task, result: providerResult });
    } catch {
      check = { passed: false, reason: "checker_threw" };
    }
    const independentlyChecked = check?.passed === true &&
      typeof check.checker_role === "string" && check.checker_role.length > 0 &&
      check.checker_role !== task.agent_role &&
      check.evidence_valid === true;
    const normalized = {
      task_id: task.task_id,
      agent_role: task.agent_role,
      checker_role: check?.checker_role ?? null,
      status: independentlyChecked ? "completed" : "partial",
      output_text: providerResult.output_text,
      evidence_refs: providerResult.evidence_refs,
      evidence_valid: independentlyChecked,
      error_code: independentlyChecked ? null : (check?.reason ?? "independent_check_failed")
    };
    await auditSink.append({
      type: "task.checked",
      task_id: task.task_id,
      checker_role: normalized.checker_role,
      evidence_valid: normalized.evidence_valid,
      final_status: normalized.status
    });
    return normalized;
  }));

  const accepted = results.filter((item) => item.status === "completed").length;
  const failed = results.filter((item) => ["failed", "refused"].includes(item.status)).length;
  const partial = results.filter((item) => item.status === "partial").length;
  const status = failed > 0 ? "blocked" : partial > 0 ? "partial" : "completed";
  await auditSink.append({
    type: "batch.reconciled",
    task_id: tasks[0].task_id,
    status,
    task_count: results.length,
    accepted,
    partial,
    failed
  });
  return { status, task_count: results.length, accepted, partial, failed, results };
}
