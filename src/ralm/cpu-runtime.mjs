import { digestRsu } from "./rsu-graph-store.mjs";
import { executeArithmeticProgram } from "./savgpu-interpreter.mjs";
import { analyzeSpectrum } from "./sra-spectrum.mjs";

export function runRalmCpuTask(request, { rsuStore } = {}) {
  if (!request || typeof request !== "object" || Array.isArray(request)) throw new TypeError("request must be an object");
  if (!rsuStore || typeof rsuStore.get !== "function") throw new TypeError("a scoped RSU store is required");
  const { task_id, scope, rsu_ids = [], signal, arithmetic_program, limits = {} } = request;
  if (typeof task_id !== "string" || task_id.length < 3 || task_id.length > 200) throw new TypeError("task_id must be a bounded identifier");
  if (!scope || !["user", "workspace", "session", "task", "simulation", "public"].includes(scope.scope_type) || typeof scope.scope_id !== "string" || scope.scope_id.length < 1 || scope.scope_id.length > 200) throw new TypeError("valid exact task scope is required");
  if (!Array.isArray(rsu_ids) || rsu_ids.length > 100) throw new RangeError("rsu_ids must be an array of at most 100 identifiers");

  const records = rsu_ids.map((id) => {
    if (typeof id !== "string" || id.length < 3 || id.length > 200) throw new TypeError("each RSU identifier must be a bounded string");
    const record = rsuStore.get(id, scope);
    if (!record) throw new Error(`RSU not found in requested scope: ${id}`);
    return Object.freeze({ rsu_id: id, digest: digestRsu(record), kind: record.kind });
  });

  const spectrum = signal === undefined ? null : analyzeSpectrum(signal.samples, {
    sampleRateHz: signal.sampleRateHz,
    maxSamples: limits.maxSamples ?? 1024
  });
  const arithmetic = arithmetic_program === undefined ? null : executeArithmeticProgram(arithmetic_program, {
    registerCount: limits.registerCount ?? 16,
    maxInstructions: limits.maxInstructions ?? 10_000,
    maxIntegerBits: limits.maxIntegerBits ?? 4096,
    outputRegister: limits.outputRegister ?? 0
  });

  return Object.freeze({
    protocol_version: "RALM-CPU-TASK-0.1.0",
    task_id,
    scope: Object.freeze({ ...scope }),
    status: "completed",
    rsu_inputs: Object.freeze(records),
    spectrum: spectrum ? Object.freeze({
      sample_count: spectrum.sample_count,
      sample_rate_hz: spectrum.sample_rate_hz,
      dominant_frequency_hz: spectrum.dominant_frequency_hz,
      dominant_magnitude: spectrum.dominant_magnitude,
      frequency_resolution_hz: spectrum.frequency_resolution_hz
    }) : null,
    arithmetic: arithmetic ? Object.freeze({
      output: arithmetic.output,
      instructions_executed: arithmetic.instructions_executed,
      isa_version: arithmetic.isa_version
    }) : null,
    execution: Object.freeze({
      backend: "cpu-reference",
      hardware_gpu_used: false,
      model_training_performed: false
    })
  });
}
