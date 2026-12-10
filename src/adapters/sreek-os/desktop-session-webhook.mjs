import { simulateDesktopSession } from "../sreek-os/desktop-session.mjs";

/**
 * Pure HTTP-boundary contract for Make webhook 7222646.
 * This is not a listening HTTP server and does not expose a network endpoint.
 */
export function handleDesktopSessionWebhook(input) {
  const decision = simulateDesktopSession(input);
  const body = {
    session_decision: decision.session_decision ?? "",
    session_id: input?.session_id ?? "",
    user_id: input?.user_id ?? "",
    instance_id: input?.instance_id ?? "",
    desktop_profile: input?.desktop_profile ?? "",
    execution_mode: decision.execution_mode ?? "CONTROL_PLANE_SIMULATION_ONLY",
    persistence_status: decision.persistence_status ?? "NOT_PERSISTED_STORAGE_QUOTA_BLOCKED",
    renderer_status: decision.renderer_status ?? "NO_GRAPHICAL_RENDERER_CONNECTED",
    idempotency_key: input?.idempotency_key ?? "",
    resource_decision: decision.resource_decision ?? "",
    allocated_vcpu: String(decision.allocated_vcpu ?? 0),
    allocated_vgpu: String(decision.allocated_vgpu ?? 0),
    allocated_ram_gb: String(decision.allocated_ram_gb ?? 0),
    allocated_storage_gb: String(decision.allocated_storage_gb ?? 0)
  };
  return {
    status: 200,
    headers: { "content-type": "application/json" },
    body,
    simulated: true,
    network_listener: false
  };
}
