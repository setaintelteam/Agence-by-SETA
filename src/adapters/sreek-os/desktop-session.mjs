const ACTIONS = new Set(["start", "suspend", "resume", "close"]);
const STATES = new Set(["new", "active", "suspended", "closed"]);
const INSTANCE_STATES = new Set(["running", "stopped", "available", "released"]);
const PROFILES = new Set(["sreek-desktop", "seta-console"]);
const RESOURCE_FIELDS = ["vcpu", "vgpu", "ram_gb", "storage_gb"];

function finiteNonNegative(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

/**
 * Deterministic desktop-session decision simulator.
 * It does not create a VM, renderer, remote desktop, or persistent session.
 * Rules are a conservative first native contract, not yet proven parity with
 * Make scenario 7222651's configured math expressions.
 */
export function simulateDesktopSession(payload) {
  const errors = [];
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { decision: "REJECTED", reason: "payload_must_be_object" };
  }

  const { session_id, user_id, instance_id, desktop_profile, requested_action,
    authentication_status, session_state, instance_state } = payload;

  for (const [key, value] of Object.entries({ session_id, user_id, instance_id })) {
    if (typeof value !== "string" || value.trim().length === 0) errors.push(`invalid_${key}`);
  }
  if (!PROFILES.has(desktop_profile)) errors.push("invalid_desktop_profile");
  if (!ACTIONS.has(requested_action)) errors.push("invalid_requested_action");
  if (!STATES.has(session_state)) errors.push("invalid_session_state");
  if (!INSTANCE_STATES.has(instance_state)) errors.push("invalid_instance_state");
  if (authentication_status !== "verified") errors.push("authentication_not_verified");

  const resources = {};
  for (const field of RESOURCE_FIELDS) {
    const requested = payload[`requested_${field}`] ?? 0;
    const capacity = payload[`capacity_${field}`] ?? 0;
    if (!finiteNonNegative(requested) || !finiteNonNegative(capacity)) {
      errors.push(`invalid_resource_${field}`);
    } else {
      resources[field] = { requested, capacity, admitted: Math.min(requested, capacity) };
      if (requested > capacity) errors.push(`insufficient_${field}`);
    }
  }

  if (errors.length) {
    return { decision: "REJECTED", reason: "validation_or_capacity_failed", errors, simulated: true };
  }

  const transitions = {
    start: { from: ["new"], to: "active" },
    resume: { from: ["suspended"], to: "active" },
    suspend: { from: ["active"], to: "suspended" },
    close: { from: ["new", "active", "suspended"], to: "closed" }
  };
  const transition = transitions[requested_action];
  if (!transition.from.includes(session_state)) {
    return { decision: "REJECTED", reason: "invalid_session_transition", simulated: true };
  }
  if (["start", "resume"].includes(requested_action) && instance_state !== "running") {
    return { decision: "REJECTED", reason: "instance_not_running", simulated: true };
  }

  return {
    decision: "ACCEPTED_FOR_SIMULATION",
    simulated: true,
    physical_execution: false,
    persistence: "not_implemented",
    renderer: "not_connected",
    session: { session_id, user_id, instance_id, desktop_profile, previous_state: session_state, next_state: transition.to },
    resources
  };
}
