const ACTIONS = new Set(["start", "suspend", "resume", "close"]);
const STATES = new Set(["new", "active", "suspended", "closed"]);
const INSTANCE_STATES = new Set(["running", "stopped", "available", "released"]);
const PROFILES = new Set(["sreek-desktop", "seta-console"]);
const RESOURCE_FIELDS = ["vcpu", "vgpu", "ram_gb", "storage_gb"];

function finiteNonNegative(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

/**
 * Deterministic control-plane simulation for Make scenario 7222651.
 * No VM, renderer, persistent session, reservation, or physical compute is created.
 * The decision predicates mirror the inspected Make math expressions; input
 * validation is intentionally stricter than Make's UI-level select constraints.
 */
export function simulateDesktopSession(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { session_decision: "blocked_invalid_payload", resource_decision: "CAPACITY_DENIED_OR_INVALID" };
  }

  const errors = [];
  const { session_id, user_id, instance_id, desktop_profile, requested_action,
    authentication_status, session_state, instance_state, idempotency_key } = payload;

  for (const [key, value] of Object.entries({ session_id, user_id, instance_id, idempotency_key })) {
    if (typeof value !== "string" || value.length === 0) errors.push(`missing_${key}`);
  }
  if (!PROFILES.has(desktop_profile)) errors.push("invalid_desktop_profile");
  if (!ACTIONS.has(requested_action)) errors.push("invalid_requested_action");
  if (!STATES.has(session_state)) errors.push("invalid_session_state");
  if (!INSTANCE_STATES.has(instance_state)) errors.push("invalid_instance_state");

  const resources = {};
  for (const field of RESOURCE_FIELDS) {
    const requested = payload[`requested_${field}`] ?? 0;
    const capacity = payload[`capacity_${field}`] ?? 0;
    if (!finiteNonNegative(requested) || !finiteNonNegative(capacity) || requested > capacity) {
      errors.push(`invalid_or_insufficient_${field}`);
    } else {
      resources[field] = { requested, capacity, remaining: capacity - requested };
    }
  }

  const resourceDecision = errors.some(error => error.startsWith("invalid_or_insufficient_"))
    ? "CAPACITY_DENIED_OR_INVALID"
    : "ALLOCATED_SIMULATION";

  if (resourceDecision !== "ALLOCATED_SIMULATION") {
    return {
      session_decision: "blocked_resource_capacity",
      resource_decision: resourceDecision,
      errors,
      execution_mode: "CONTROL_PLANE_SIMULATION_ONLY",
      persistence_status: "NOT_PERSISTED_STORAGE_QUOTA_BLOCKED",
      renderer_status: "NO_GRAPHICAL_RENDERER_CONNECTED",
      reservation_status: "NOT_RESERVED",
      allocated_vcpu: 0, allocated_vgpu: 0, allocated_ram_gb: 0, allocated_storage_gb: 0,
      remaining_vcpu: payload.capacity_vcpu ?? 0,
      remaining_vgpu: payload.capacity_vgpu ?? 0,
      remaining_ram_gb: payload.capacity_ram_gb ?? 0,
      remaining_storage_gb: payload.capacity_storage_gb ?? 0
    };
  }

  let sessionDecision;
  if (authentication_status !== "verified") sessionDecision = "blocked_authentication";
  else if (!session_id) sessionDecision = "blocked_missing_session_id";
  else if (!user_id) sessionDecision = "blocked_missing_user_id";
  else if (!instance_id) sessionDecision = "blocked_missing_instance_id";
  else if (!idempotency_key) sessionDecision = "blocked_missing_idempotency_key";
  else if (requested_action === "start" && session_state === "new" && instance_state === "running") {
    sessionDecision = "session_start_accepted_simulation";
  } else if (requested_action === "resume" && session_state === "suspended" && instance_state === "running") {
    sessionDecision = "session_resume_accepted_simulation";
  } else if (requested_action === "suspend" && session_state === "active" && instance_state === "running") {
    sessionDecision = "session_suspend_accepted_simulation";
  } else if (requested_action === "close" && ["active", "suspended"].includes(session_state)) {
    sessionDecision = "session_close_accepted_simulation";
  } else {
    sessionDecision = "blocked_invalid_session_transition";
  }

  const admitted = sessionDecision.startsWith("session_") && sessionDecision.endsWith("_accepted_simulation");
  return {
    session_decision: sessionDecision,
    resource_decision: resourceDecision,
    execution_mode: "CONTROL_PLANE_SIMULATION_ONLY",
    persistence_status: "NOT_PERSISTED_STORAGE_QUOTA_BLOCKED",
    renderer_status: "NO_GRAPHICAL_RENDERER_CONNECTED",
    reservation_status: admitted ? "ADMISSION_ONLY_NOT_RESERVED" : "NOT_RESERVED",
    resource_ledger_key: "",
    allocated_vcpu: admitted ? resources.vcpu.requested : 0,
    allocated_vgpu: admitted ? resources.vgpu.requested : 0,
    allocated_ram_gb: admitted ? resources.ram_gb.requested : 0,
    allocated_storage_gb: admitted ? resources.storage_gb.requested : 0,
    remaining_vcpu: admitted ? resources.vcpu.remaining : resources.vcpu.capacity,
    remaining_vgpu: admitted ? resources.vgpu.remaining : resources.vgpu.capacity,
    remaining_ram_gb: admitted ? resources.ram_gb.remaining : resources.ram_gb.capacity,
    remaining_storage_gb: admitted ? resources.storage_gb.remaining : resources.storage_gb.capacity,
    simulated: true,
    physical_execution: false,
    idempotency: "input_key_echo_only_no_durable_deduplication",
    session: { session_id, user_id, instance_id, desktop_profile, requested_action, session_state }
  };
}
