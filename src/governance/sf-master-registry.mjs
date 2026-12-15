import { createHash } from "node:crypto";

const STATES = new Set(["PROPOSED", "REGISTERED", "IMPLEMENTED", "TESTED", "REVIEWED", "ACCEPTED", "BLOCKED", "DEFERRED", "REJECTED"]);
const canonical = (value) => {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object") return "{" + Object.keys(value).sort().map((key) => JSON.stringify(key) + ":" + canonical(value[key])).join(",") + "}";
  return JSON.stringify(value);
};
export function taskDigest(task) {
  const { acceptance_receipt: _receipt, ...payload } = task;
  return createHash("sha256").update(canonical(payload)).digest("hex");
}
export function verifyAcceptanceReceipt(task) {
  const receipt = task?.acceptance_receipt;
  if (!receipt) return { valid: false, reason: "missing acceptance receipt" };
  if (typeof receipt.receipt_id !== "string" || !receipt.receipt_id) return { valid: false, reason: "acceptance receipt ID is missing" };
  if (receipt.task_id !== task.task_id || receipt.revision !== task.revision) return { valid: false, reason: "receipt task identity or revision mismatch" };
  if (receipt.task_sha256 !== taskDigest({ ...task, acceptance_receipt: undefined })) return { valid: false, reason: "receipt task digest mismatch" };
  if (receipt.outcome !== "ACCEPTED" || !receipt.reviewer || !receipt.reviewed_at) return { valid: false, reason: "receipt review is incomplete" };
  if (!receipt.implementation_refs?.length || !receipt.test_evidence?.length) return { valid: false, reason: "receipt lacks implementation or test evidence" };
  if (!receipt.review_evidence?.length || canonical(receipt.implementation_refs) !== canonical(task.implementation_refs) || canonical(receipt.test_evidence) !== canonical(task.test_evidence) || canonical(receipt.review_evidence) !== canonical(task.review_evidence)) return { valid: false, reason: "receipt evidence does not match task evidence" };
  return { valid: true };
}
export function validateRegistryInvariants(registry) {
  const errors = [];
  const tasks = Array.isArray(registry?.tasks) ? registry.tasks : [];
  const byId = new Map();
  const receiptIds = new Map();
  for (const task of tasks) {
    if (!task || typeof task.task_id !== "string") { errors.push("task has no string task_id"); continue; }
    if (byId.has(task.task_id)) errors.push("duplicate task_id: " + task.task_id);
    else byId.set(task.task_id, task);
    if (!STATES.has(task.status)) errors.push("unknown status for " + task.task_id);
    if (task.duplicate_of === task.task_id) errors.push("task cannot duplicate itself: " + task.task_id);
    if (task.supersedes === task.task_id) errors.push("task cannot supersede itself: " + task.task_id);
    if (task.duplicate_of && task.status !== "REJECTED") errors.push("duplicate record must be REJECTED: " + task.task_id);
    if (task.status === "ACCEPTED" && !verifyAcceptanceReceipt(task).valid) errors.push("invalid acceptance receipt for " + task.task_id + ": " + verifyAcceptanceReceipt(task).reason);
    if (task.status === "ACCEPTED" && task.acceptance_receipt?.receipt_id) {
      const receiptId = task.acceptance_receipt.receipt_id;
      if (receiptIds.has(receiptId)) errors.push("duplicate acceptance receipt_id: " + receiptId);
      else receiptIds.set(receiptId, task.task_id);
    }
    if (task.status !== "ACCEPTED" && task.acceptance_receipt) errors.push("non-accepted task has an acceptance receipt: " + task.task_id);
  }
  for (const task of tasks) {
    if (!task || typeof task.task_id !== "string") continue;
    for (const dependency of task.dependencies ?? []) {
      if (!byId.has(dependency)) errors.push("unknown dependency " + dependency + " for " + task.task_id);
      else if (task.status === "ACCEPTED" && byId.get(dependency).status !== "ACCEPTED") errors.push("accepted task has non-accepted dependency " + dependency + " for " + task.task_id);
    }
    for (const relation of ["duplicate_of", "supersedes"]) if (task[relation] && !byId.has(task[relation])) errors.push("unknown " + relation + " target " + task[relation] + " for " + task.task_id);
  }
  const visiting = new Set();
  const visited = new Set();
  const visit = (id) => {
    if (visiting.has(id)) { errors.push("dependency cycle detected at " + id); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    const task = byId.get(id);
    for (const dependency of task?.dependencies ?? []) if (byId.has(dependency)) visit(dependency);
    visiting.delete(id);
    visited.add(id);
  };
  for (const id of byId.keys()) visit(id);
  return { valid: errors.length === 0, errors };
}
export function summarizeRegistry(registry) {
  const counts = Object.fromEntries([...STATES].map((state) => [state, 0]));
  const tasks = Array.isArray(registry?.tasks) ? registry.tasks : [];
  for (const task of tasks) if (STATES.has(task?.status)) counts[task.status] += 1;
  const reconciliation = validateRegistryInvariants(registry);
  // Keep lifecycle status totals visible, but never count ACCEPTED records unless
  // the entire registry is internally consistent and every receipt is verified.
  return {
    total: tasks.length,
    accepted: reconciliation.valid ? counts.ACCEPTED : 0,
    counts,
    reconciliation_valid: reconciliation.valid,
    reconciliation_errors: reconciliation.errors
  };
}
