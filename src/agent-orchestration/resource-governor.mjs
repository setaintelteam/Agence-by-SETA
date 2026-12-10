import { validateAgentTask } from "./policy.mjs";

const RESOURCE_KEYS = Object.freeze(["max_model_calls","max_tool_calls","max_tokens"]);
const DEFAULT_LIMITS = Object.freeze({
  max_concurrent_tasks:12, max_model_calls:120, max_tool_calls:60, max_tokens:120000
});

export function createResourceGovernor({ limits = {} } = {}) {
  const ceiling = { ...DEFAULT_LIMITS, ...limits };
  for (const [key,value] of Object.entries(ceiling)) {
    if (!Number.isSafeInteger(value) || value < 0) throw new RangeError("invalid_resource_limit:" + key);
  }
  const reservations = new Map();
  const totals = { model_calls:0, tool_calls:0, tokens:0 };

  function activeCount() { return [...reservations.values()].filter((item)=>!item.released).length; }
  function reservedCapacity(resource) {
    const budgetKey = RESOURCE_KEYS[["model_calls","tool_calls","tokens"].indexOf(resource)];
    return [...reservations.values()].filter((item)=>!item.released)
      .reduce((sum,item)=>sum + item.budget[budgetKey] - item.used[resource],0);
  }
  function snapshot() {
    return Object.freeze({
      active_tasks:activeCount(),
      totals:{...totals},
      reserved_capacity:{model_calls:reservedCapacity("model_calls"),tool_calls:reservedCapacity("tool_calls"),tokens:reservedCapacity("tokens")},
      limits:{...ceiling},
      reservations:[...reservations.values()].map((item)=>({
        task_id:item.task_id, used:{...item.used}, budget:{...item.budget}, released:item.released
      }))
    });
  }
  function reserve(task) {
    const validation = validateAgentTask(task);
    if (!validation.valid) return { accepted:false, code:"TASK_INVALID", reasons:validation.errors };
    if (reservations.has(task.task_id)) return { accepted:false, code:"TASK_ALREADY_RESERVED" };
    if (activeCount() >= ceiling.max_concurrent_tasks) return { accepted:false, code:"CONCURRENCY_LIMIT" };
    const requested = task.budget;
    const map = { max_model_calls:"model_calls", max_tool_calls:"tool_calls", max_tokens:"tokens" };
    for (const [budgetKey,totalKey] of Object.entries(map)) {
      if (totals[totalKey] + reservedCapacity(totalKey) + requested[budgetKey] > ceiling[budgetKey]) {
        return { accepted:false, code:"GLOBAL_BUDGET_EXCEEDED", resource:totalKey };
      }
    }
    const item = { task_id:task.task_id, budget:{...requested}, used:{model_calls:0,tool_calls:0,tokens:0}, released:false };
    reservations.set(task.task_id,item);
    return { accepted:true, reservation:{task_id:task.task_id,budget:{...item.budget}} };
  }
  function consume(taskId, resource, amount = 1) {
    const item = reservations.get(taskId);
    if (!item || item.released) return { accepted:false, code:"RESERVATION_NOT_ACTIVE" };
    if (!["model_calls","tool_calls","tokens"].includes(resource) || !Number.isSafeInteger(amount) || amount < 1) {
      return { accepted:false, code:"RESOURCE_CHARGE_INVALID" };
    }
    const budgetKey = RESOURCE_KEYS[["model_calls","tool_calls","tokens"].indexOf(resource)];
    if (item.used[resource] + amount > item.budget[budgetKey]) return { accepted:false, code:"TASK_BUDGET_EXCEEDED" };
    if (totals[resource] + amount > ceiling[budgetKey]) return { accepted:false, code:"GLOBAL_BUDGET_EXCEEDED" };
    item.used[resource] += amount;
    totals[resource] += amount;
    return { accepted:true, remaining:item.budget[budgetKey]-item.used[resource] };
  }
  function release(taskId) {
    const item = reservations.get(taskId);
    if (!item) return { released:false, code:"RESERVATION_NOT_FOUND" };
    if (item.released) return { released:false, code:"RESERVATION_ALREADY_RELEASED" };
    item.released = true;
    return { released:true, usage:{...item.used} };
  }
  return Object.freeze({ reserve, consume, release, snapshot });
}
