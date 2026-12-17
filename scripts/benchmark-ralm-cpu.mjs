import os from "node:os";
import { RsuGraphStore } from "../src/ralm/rsu-graph-store.mjs";
import { executeArithmeticProgram } from "../src/ralm/savgpu-interpreter.mjs";
import { analyzeSpectrum } from "../src/ralm/sra-spectrum.mjs";

const now = () => process.hrtime.bigint();
const elapsedMs = (start) => Number(now() - start) / 1e6;
const scope = { scope_type: "workspace", scope_id: "ralm-cpu-benchmark" };
const before = process.memoryUsage();

const store = new RsuGraphStore({
  validate: (record) => Boolean(record && typeof record.rsu_id === "string" && record.scope && record.payload),
  maxRecords: 10_000
});
let start = now();
for (let i = 0; i < 2_500; i += 1) {
  store.insert({
    schema_version: "1.0.0",
    rsu_id: `entity:benchmark-${String(i).padStart(5, "0")}`,
    kind: "entity",
    payload: { label: `Synthetic benchmark entity ${i}` },
    scope,
    confidence: { value: 1, calibration: "uncalibrated" },
    provenance: { source_type: "simulation", source_id: "benchmark-v1", observed_at: "2026-01-01T00:00:00Z", transformation: "synthetic-fixture" },
    status: "candidate",
    permissions: { visibility: "workspace", processing: ["parse", "retrieve"] }
  });
}
const graphInsertMs = elapsedMs(start);
start = now();
for (let i = 0; i < 2_500; i += 1) store.get(`entity:benchmark-${String(i).padStart(5, "0")}`, scope);
const graphLookupMs = elapsedMs(start);

const sampleCount = 1024;
const samples = Array.from({ length: sampleCount }, (_, i) => Math.cos(2 * Math.PI * 64 * i / sampleCount));
start = now();
const spectrum = analyzeSpectrum(samples, { sampleRateHz: 1024 });
const spectrumMs = elapsedMs(start);

const program = [
  { op: "CONST", dst: 0, value: "1" },
  { op: "CONST", dst: 1, value: "1" },
  ...Array.from({ length: 4_997 }, () => ({ op: "ADD", dst: 0, a: 0, b: 1 })),
  { op: "HALT" }
];
start = now();
const arithmetic = executeArithmeticProgram(program);
const arithmeticMs = elapsedMs(start);

const after = process.memoryUsage();
const report = {
  benchmark_version: "RALM-CPU-BENCH-0.1.0",
  synthetic_only: true,
  backend: "host-cpu-reference",
  hardware_gpu_used: false,
  model_training_performed: false,
  environment: {
    node: process.version,
    platform: process.platform,
    architecture: process.arch,
    cpu_model: os.cpus()[0]?.model ?? "unknown",
    logical_cpu_count: os.cpus().length
  },
  workloads: {
    rsu_insert: { records: store.size, wall_time_ms: graphInsertMs },
    rsu_lookup: { lookups: 2_500, wall_time_ms: graphLookupMs },
    dft_spectrum: { samples: sampleCount, bins: spectrum.bins.length, dominant_frequency_hz: spectrum.dominant_frequency_hz, wall_time_ms: spectrumMs },
    savgpu_integer_program: { instructions: arithmetic.instructions_executed, output: arithmetic.output, wall_time_ms: arithmeticMs }
  },
  memory_snapshot_bytes: {
    rss_before: before.rss,
    rss_after: after.rss,
    heap_used_before: before.heapUsed,
    heap_used_after: after.heapUsed,
    heap_used_delta: after.heapUsed - before.heapUsed
  },
  note: "Single-run local/CI reference measurements only; not a statistically controlled performance claim. Compare multiple repetitions on the same named host before drawing conclusions."
};
process.stdout.write(JSON.stringify(report, null, 2) + "\n");
