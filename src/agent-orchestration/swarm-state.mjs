const TRANSITIONS = {
  queued: new Set(["assigned", "cancelled", "blocked"]),
  assigned: new Set(["running", "cancelled", "blocked"]),
  running: new Set(["collecting", "cancelled", "blocked", "failed"]),
  collecting: new Set(["checking", "partial", "blocked", "cancelled"]),
  checking: new Set(["completed", "partial", "blocked", "cancelled"]),
  completed: new Set(),
  partial: new Set(),
  blocked: new Set(),
  cancelled: new Set(),
  failed: new Set()
};

const TERMINAL = new Set(["completed", "partial", "blocked", "cancelled", "failed"]);

export function transitionSwarmState(current, next, context = {}) {
  if (!Object.hasOwn(TRANSITIONS, current) || !Object.hasOwn(TRANSITIONS, next)) {
    return { allowed: false, state: current, reason: "unknown_state" };
  }
  if (TERMINAL.has(current)) return { allowed: false, state: current, reason: "terminal_state" };
  if (!TRANSITIONS[current].has(next)) return { allowed: false, state: current, reason: "transition_not_allowed" };
  if (next === "checking" && context.resultsCollected !== true) {
    return { allowed: false, state: current, reason: "results_not_collected" };
  }
  if (next === "completed" && (context.independentCheckPassed !== true || context.evidenceComplete !== true)) {
    return { allowed: false, state: current, reason: "independent_check_and_evidence_required" };
  }
  if (next === "partial" && context.unresolvedItems !== true) {
    return { allowed: false, state: current, reason: "partial_requires_unresolved_items" };
  }
  if (next === "blocked" && typeof context.blocker !== "string") {
    return { allowed: false, state: current, reason: "blocker_record_required" };
  }
  if (next === "cancelled" && typeof context.cancellationReason !== "string") {
    return { allowed: false, state: current, reason: "cancellation_reason_required" };
  }
  if (next === "failed" && typeof context.failureCode !== "string") {
    return { allowed: false, state: current, reason: "failure_code_required" };
  }
  return { allowed: true, state: next, reason: "transition_accepted" };
}

export function isTerminalSwarmState(state) {
  return TERMINAL.has(state);
}
