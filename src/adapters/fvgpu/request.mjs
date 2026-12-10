const ACTIONS = new Set(["allocate", "release", "inspect"]);
const RESOURCE = "virtual_gpu";
const EXECUTION_MODE = "simulation";

/**
 * FVGPU-001 request contract candidate based on the user's recorded test payload.
 * This is validation/normalization only: no device discovery, reservation,
 * GPU allocation, rendering, or physical execution occurs.
 */
export function validateFvgpuRequest(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { accepted: false, status: 400, errors: ["object_payload_required"] };
  }

  const errors = [];
  if (!ACTIONS.has(payload.action)) errors.push("unsupported_action");
  if (payload.resource !== RESOURCE) errors.push("resource_must_be_virtual_gpu");
  if (typeof payload.workload !== "string" || !payload.workload.trim()) errors.push("workload_required");
  if (typeof payload.device_class !== "string" || !payload.device_class.trim()) errors.push("device_class_required");
  if (!Number.isInteger(payload.target_fps) || payload.target_fps < 1 || payload.target_fps > 240) {
    errors.push("target_fps_out_of_range");
  }
  if (typeof payload.quality !== "string" || !payload.quality.trim()) errors.push("quality_profile_required");
  if (payload.execution_mode !== EXECUTION_MODE) errors.push("simulation_mode_required");
  if (payload.physical_gpu_claim !== false) errors.push("physical_gpu_claim_must_be_false");
  if (payload.test_mode !== true) errors.push("test_mode_required");

  if (errors.length) return { accepted: false, status: 403, errors, execution: "NOT_EXECUTED" };

  return {
    accepted: true,
    status: 202,
    request: {
      action: payload.action,
      resource: RESOURCE,
      workload: payload.workload,
      device_class: payload.device_class,
      target_fps: payload.target_fps,
      quality: payload.quality,
      execution_mode: EXECUTION_MODE,
      physical_gpu_claim: false,
      test_mode: true
    },
    execution: "SIMULATION_REQUEST_ACCEPTED",
    physical_execution: false,
    allocation_performed: false,
    device_reserved: false
  };
}
