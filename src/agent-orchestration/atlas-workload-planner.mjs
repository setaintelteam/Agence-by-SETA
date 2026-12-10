const QUALITY_FACTORS = Object.freeze({ ADQ_001:1, balanced:0.7, preview:0.35 });
const DEVICE_CLASSES = new Set(["ios","desktop","simulated_node"]);

export function planAtlasWorkload(input) {
  const errors=[];
  if (!input || typeof input !== "object" || Array.isArray(input)) return {valid:false,errors:["workload_object_required"]};
  if (typeof input.workload_id !== "string" || !input.workload_id.trim()) errors.push("workload_id_required");
  if (!DEVICE_CLASSES.has(input.device_class)) errors.push("device_class_unsupported");
  if (!Number.isInteger(input.target_fps) || input.target_fps < 1 || input.target_fps > 120) errors.push("target_fps_out_of_range");
  if (!Object.hasOwn(QUALITY_FACTORS,input.quality_profile)) errors.push("quality_profile_unknown");
  if (input.execution_mode !== "simulation") errors.push("simulation_mode_required");
  if (input.physical_gpu_claim !== false) errors.push("physical_gpu_claim_must_be_false");
  if (errors.length) return {valid:false,errors};
  const qualityFactor=QUALITY_FACTORS[input.quality_profile];
  const virtualComputeUnits=Math.ceil(input.target_fps/30*qualityFactor*100);
  return {
    valid:true,
    plan:{
      workload_id:input.workload_id,device_class:input.device_class,target_fps:input.target_fps,
      quality_profile:input.quality_profile,execution_mode:"simulation",
      allocation:{virtual_compute_units:virtualComputeUnits,virtual_memory_units:Math.ceil(virtualComputeUnits*1.5)},
      physical_gpu_claim:false,hardware_execution:false,
      qualification_note:"Deterministic planning estimate only; not a benchmark, reservation, or hardware execution."
    }
  };
}
