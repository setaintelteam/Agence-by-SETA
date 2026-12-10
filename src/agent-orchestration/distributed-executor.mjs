import { evaluateFanout, evaluateDelegation, validateAgentTask } from "./policy.mjs";

const SWARMS = new Set(["governance", "engineering", "validation", "systems"]);

function abortError() {
  const error = new Error("execution_cancelled");
  error.code = "execution_cancelled";
  return error;
}

async function runAttempt(provider, task, { timeoutMs, signal }) {
  if (signal?.aborted) throw abortError();
  const controller = new AbortController();
  const relayAbort = () => controller.abort(signal?.reason);
  let abortListener;
  signal?.addEventListener("abort", relayAbort, { once: true });
  let timer;
  try {
    const cancellation = signal ? new Promise((_, reject) => {
      abortListener = () => reject(abortError());
      signal.addEventListener("abort", abortListener, { once: true });
      if (signal.aborted) abortListener();
    }) : new Promise(() => {});
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => {
        controller.abort(new Error("task_timeout"));
        const error = new Error("task_timeout");
        error.code = "task_timeout";
        reject(error);
      }, timeoutMs);
    });
    const execution = Promise.resolve().then(() => provider.run(task, { signal: controller.signal }));
    return await Promise.race([execution, timeout, cancellation]);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", relayAbort);
    if (abortListener) signal?.removeEventListener("abort", abortListener);
  }
}

async function executeTask(task, { provider, checker, auditSink, ledger, timeoutMs, maxRetries, signal }) {
  const claim = await ledger.claim(task.idempotency_key, task.task_id);
  if (!claim.accepted || claim.replay) {
    return { task_id: task.task_id, status: "blocked", error_code: claim.reason ?? "idempotency_already_claimed" };
  }
  await auditSink.append({ type: "task.assigned", task_id: task.task_id, swarm_id: task.swarm_id, agent_role: task.agent_role });
  await ledger.append({ type: "task.assigned", task_id: task.task_id, swarm_id: task.swarm_id, agent_role: task.agent_role });
  let providerResult;
  let attempts = 0;
  while (attempts <= maxRetries) {
    if (signal?.aborted) {
      providerResult = { status: "cancelled", error_code: "execution_cancelled" };
      break;
    }
    attempts += 1;
    try {
      providerResult = await runAttempt(provider, task, { timeoutMs, signal });
      if (providerResult?.status === "completed") break;
      if (providerResult?.status === "refused" || providerResult?.status === "cancelled") break;
    } catch (error) {
      if (error?.code === "execution_cancelled" || signal?.aborted) {
        providerResult = { status: "cancelled", error_code: "execution_cancelled" };
        break;
      }
      providerResult = { status: "failed", error_code: error?.code ?? "provider_threw" };
    }
    if (attempts <= maxRetries) {
      const retryEvent = { type: "task.retry_scheduled", task_id: task.task_id, attempt: attempts, reason: providerResult?.error_code ?? providerResult?.status };
      await auditSink.append(retryEvent);
      await ledger.append(retryEvent);
    }
  }
  const providerEvent = {
    type: "provider.result", task_id: task.task_id, attempts,
    provider: providerResult?.provider ?? provider.provider ?? "unknown",
    provider_status: providerResult?.status ?? "invalid"
  };
  await auditSink.append(providerEvent);
  await ledger.append(providerEvent);
  if (providerResult?.status === "cancelled") {
    await auditSink.append({ type: "task.cancelled", task_id: task.task_id });
    await ledger.append({ type: "task.cancelled", task_id: task.task_id });
    return { task_id: task.task_id, status: "cancelled", error_code: providerResult.error_code };
  }
  if (providerResult?.status === "refused") {
    return { task_id: task.task_id, status: "refused", error_code: providerResult.error_code ?? "provider_refused" };
  }
  if (providerResult?.task_id !== task.task_id || providerResult?.status !== "completed" ||
      typeof providerResult?.output_text !== "string" || !providerResult.output_text.trim() ||
      !Array.isArray(providerResult.evidence_refs) || providerResult.evidence_refs.length === 0) {
    return { task_id: task.task_id, status: "failed", error_code: providerResult?.error_code ?? "provider_result_invalid", attempts };
  }
  let check;
  try {
    check = await checker({ task, result: providerResult });
  } catch {
    check = { passed: false, reason: "checker_threw" };
  }
  const checked = check?.passed === true && typeof check.checker_role === "string" &&
    check.checker_role.length > 0 && check.checker_role !== task.agent_role && check.evidence_valid === true;
  const result = {
    task_id: task.task_id, swarm_id: task.swarm_id, agent_role: task.agent_role,
    checker_role: check?.checker_role ?? null, status: checked ? "completed" : "partial",
    output_text: providerResult.output_text, evidence_refs: providerResult.evidence_refs,
    evidence_valid: checked, attempts,
    error_code: checked ? null : (check?.reason ?? "independent_check_failed")
  };
  const checkedEvent = { type: "task.checked", task_id: task.task_id, checker_role: result.checker_role, evidence_valid: checked, final_status: result.status };
  await auditSink.append(checkedEvent);
  await ledger.append(checkedEvent);
  return result;
}

export async function runDistributedSwarm({
  tasks, provider, checker, auditSink, ledger, maxConcurrentPerSwarm = 3,
  maxRetries = 2, timeoutMs = 30_000, signal
}) {
  if (!Array.isArray(tasks) || tasks.length === 0) throw new TypeError("tasks_required");
  if (!provider || typeof provider.run !== "function") throw new TypeError("provider_run_required");
  if (typeof checker !== "function") throw new TypeError("independent_checker_required");
  if (!auditSink || typeof auditSink.append !== "function") throw new TypeError("append_only_audit_sink_required");
  if (!ledger || typeof ledger.claim !== "function" || typeof ledger.append !== "function") throw new TypeError("shared_ledger_contract_required");
  if (!Number.isInteger(maxConcurrentPerSwarm) || maxConcurrentPerSwarm < 1 || maxConcurrentPerSwarm > 3) throw new RangeError("concurrency_limit_must_be_1_to_3");
  if (!Number.isInteger(maxRetries) || maxRetries < 0 || maxRetries > 2) throw new RangeError("retry_limit_must_be_0_to_2");
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1) throw new RangeError("timeout_ms_must_be_positive");

  const ids = new Set();
  const keys = new Set();
  const groups = new Map();
  for (const task of tasks) {
    const validation = validateAgentTask(task);
    if (!validation.valid) throw new TypeError(`task_invalid:${task?.task_id ?? "unknown"}:${validation.errors.join(",")}`);
    if (!SWARMS.has(task.swarm_id)) throw new TypeError("unknown_swarm");
    if (ids.has(task.task_id)) throw new TypeError("duplicate_task_id");
    if (keys.has(task.idempotency_key)) throw new TypeError("duplicate_idempotency_key");
    ids.add(task.task_id);
    keys.add(task.idempotency_key);
    if (!groups.has(task.swarm_id)) groups.set(task.swarm_id, []);
    groups.get(task.swarm_id).push(task);
  }

  const swarmRuns = await Promise.all([...groups.entries()].map(async ([swarmId, swarmTasks]) => {
    const results = new Array(swarmTasks.length);
    let cursor = 0;
    const workerCount = Math.min(maxConcurrentPerSwarm, swarmTasks.length);
    await Promise.all(Array.from({ length: workerCount }, async () => {
      while (true) {
        const index = cursor++;
        if (index >= swarmTasks.length) return;
        const task = swarmTasks[index];
        const result = await executeTask(task, { provider, checker, auditSink, ledger, timeoutMs, maxRetries, signal });
        results[index] = result;
        await ledger.append({ type: "task.result", task_id: task.task_id, swarm_id: swarmId, status: result.status });
      }
    }));
    return results;
  }));
  const results = swarmRuns.flat();
  const accepted = results.filter((item) => item.status === "completed").length;
  const partial = results.filter((item) => item.status === "partial").length;
  const cancelled = results.filter((item) => item.status === "cancelled").length;
  const failed = results.filter((item) => ["failed", "refused", "blocked"].includes(item.status)).length;
  const status = failed ? "blocked" : cancelled ? "cancelled" : partial ? "partial" : "completed";
  const summary = { status, task_count: results.length, accepted, partial, failed, cancelled, results };
  await auditSink.append({ type: "distributed_run.reconciled", task_count: results.length, accepted, partial, failed, cancelled, status });
  await ledger.append({ type: "distributed_run.reconciled", task_count: results.length, accepted, partial, failed, cancelled, status });
  return summary;
}

export async function dispatchDelegatedTasks({ parent, children, dispatch }) {
  if (typeof dispatch !== "function") throw new TypeError("dispatch_function_required");
  const fanout = evaluateFanout(parent, children);
  if (!fanout.allowed) return { status: "blocked", reason: fanout.reason, decisions: fanout.decisions ?? [] };
  const handoffs = children.map((child) => ({ parent_task_id: parent.task_id, child_task_id: child.task_id, from_swarm: parent.swarm_id, to_swarm: child.swarm_id }));
  const results = await Promise.all(children.map((child) => dispatch(child, { parent })));
  return { status: results.every((item) => item?.status === "completed") ? "completed" : "partial", handoffs, results };
}

export function evaluateCrossSwarmHandoff(parent, child) {
  const decision = evaluateDelegation(parent, child);
  if (!decision.allowed) return decision;
  return { ...decision, cross_swarm: parent.swarm_id !== child.swarm_id, from_swarm: parent.swarm_id, to_swarm: child.swarm_id };
}

export async function resolveAgentDisagreement({ taskId, candidates, adjudicator }) {
  if (typeof taskId !== "string" || !taskId || !Array.isArray(candidates) || candidates.length < 2) throw new TypeError("disagreement_inputs_required");
  if (!adjudicator || typeof adjudicator.run !== "function" || typeof adjudicator.role !== "string") throw new TypeError("independent_adjudicator_required");
  if (candidates.some((item) => item?.task_id !== taskId || typeof item.agent_role !== "string" || typeof item.output_text !== "string" || !Array.isArray(item.evidence_refs))) {
    return { status: "blocked", reason: "candidate_contract_invalid" };
  }
  if (candidates.some((item) => item.agent_role === adjudicator.role || item.checker_role === adjudicator.role)) {
    return { status: "blocked", reason: "adjudicator_not_independent" };
  }
  const decision = await adjudicator.run({ task_id: taskId, candidates });
  if (decision?.task_id !== taskId || !["accept", "reject", "defer"].includes(decision?.decision) ||
      typeof decision.rationale !== "string" || !decision.rationale.trim() ||
      !Array.isArray(decision.evidence_refs) || decision.evidence_refs.length === 0) {
    return { status: "partial", reason: "adjudication_evidence_incomplete" };
  }
  return {
    status: decision.decision === "defer" ? "partial" : "completed",
    task_id: taskId,
    adjudicator_role: adjudicator.role,
    decision: decision.decision,
    rationale: decision.rationale,
    evidence_refs: decision.evidence_refs
  };
}
