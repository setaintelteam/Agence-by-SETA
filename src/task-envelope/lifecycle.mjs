const TRANSITIONS = Object.freeze({
  RECEIVED: new Set(["VALIDATED", "REJECTED", "EXPIRED"]),
  VALIDATED: new Set(["QUEUED", "REJECTED", "REQUIRES_APPROVAL", "EXPIRED"]),
  REQUIRES_APPROVAL: new Set(["VALIDATED", "REJECTED", "EXPIRED"]),
  QUEUED: new Set(["RUNNING", "CANCELLED", "EXPIRED"]),
  RUNNING: new Set(["SUCCEEDED", "FAILED", "CANCELLED", "TIMED_OUT", "REQUIRES_APPROVAL"]),
  REJECTED: new Set(),
  SUCCEEDED: new Set(),
  FAILED: new Set(),
  CANCELLED: new Set(),
  TIMED_OUT: new Set(),
  EXPIRED: new Set()
});

const RFC3339 = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|([+-])(\d{2}):(\d{2}))$/;

function validTimestamp(value) {
  if (typeof value !== "string") return false;
  const m = RFC3339.exec(value);
  if (!m) return false;
  const y=Number(m[1]), mo=Number(m[2]), d=Number(m[3]);
  const h=Number(m[4]), mi=Number(m[5]), s=Number(m[6]);
  const leap=y%4===0&&(y%100!==0||y%400===0);
  const days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  const oh=m[9]===undefined?0:Number(m[9]), om=m[10]===undefined?0:Number(m[10]);
  return mo>=1&&mo<=12&&d>=1&&d<=(days[mo-1]??0)&&h<=23&&mi<=59&&s<=59&&oh<=23&&om<=59&&!Number.isNaN(Date.parse(value));
}

export function canTransition(from, to) {
  return Object.hasOwn(TRANSITIONS, from) && TRANSITIONS[from].has(to);
}

export function transitionTaskState(task, nextState, event) {
  if (task === null || typeof task !== "object" || Array.isArray(task)) {
    return { ok: false, error: "task_object_required" };
  }
  if (!Object.hasOwn(TRANSITIONS, task.status)) {
    return { ok: false, error: "unknown_current_state" };
  }
  if (!Object.hasOwn(TRANSITIONS, nextState)) {
    return { ok: false, error: "unknown_next_state" };
  }
  if (!canTransition(task.status, nextState)) {
    return { ok: false, error: "transition_not_permitted" };
  }
  if (event === null || typeof event !== "object" || Array.isArray(event)) {
    return { ok: false, error: "event_object_required" };
  }
  if (!validTimestamp(event.at)) return { ok: false, error: "invalid_event_timestamp" };
  if (typeof event.actor !== "string" || event.actor.trim().length === 0) {
    return { ok: false, error: "event_actor_required" };
  }
  if (typeof event.reason !== "string" || event.reason.trim().length === 0) {
    return { ok: false, error: "event_reason_required" };
  }
  const history = Array.isArray(task.events) ? task.events : [];
  const appended = {
    sequence: history.length + 1,
    from: task.status,
    to: nextState,
    at: event.at,
    actor: event.actor,
    reason: event.reason
  };
  return {
    ok: true,
    task: { ...task, status: nextState, events: [...history, appended] }
  };
}
