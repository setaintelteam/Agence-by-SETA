import test from "node:test";
import assert from "node:assert/strict";
import { RsuGraphStore } from "../src/ralm/rsu-graph-store.mjs";
import { runRalmCpuTask } from "../src/ralm/cpu-runtime.mjs";

const scope = { scope_type: "simulation", scope_id: "world-01" };
const validate = (r) => Boolean(r && typeof r.rsu_id === "string" && r.scope && r.payload);
const store = () => {
  const value = new RsuGraphStore({ validate });
  value.insert({
    schema_version: "1.0.0", rsu_id: "entity:world-01", kind: "entity", payload: { label: "Synthetic world" },
    scope, confidence: { value: 1, calibration: "uncalibrated" },
    provenance: { source_type: "simulation", source_id: "fixture", observed_at: "2026-01-01T00:00:00Z", transformation: "fixture" },
    status: "candidate", permissions: { visibility: "workspace", processing: ["parse", "retrieve"] }
  });
  return value;
};

test("composes scoped RSU retrieval, SRA spectrum and SAvGPU arithmetic", () => {
  const samples = Array.from({ length: 32 }, (_, i) => Math.cos(2 * Math.PI * 4 * i / 32));
  const result = runRalmCpuTask({
    task_id: "task:cpu-demo", scope, rsu_ids: ["entity:world-01"],
    signal: { samples, sampleRateHz: 32 },
    arithmetic_program: [
      { op: "CONST", dst: 1, value: "19" },
      { op: "CONST", dst: 2, value: "23" },
      { op: "MUL", dst: 0, a: 1, b: 2 },
      { op: "HALT" }
    ]
  }, { rsuStore: store() });
  assert.equal(result.status, "completed");
  assert.equal(result.rsu_inputs.length, 1);
  assert.equal(result.spectrum.dominant_frequency_hz, 4);
  assert.equal(result.arithmetic.output, "437");
  assert.equal(result.execution.hardware_gpu_used, false);
  assert.equal(result.execution.model_training_performed, false);
});

test("rejects cross-scope RSU references", () => {
  const otherScope = { scope_type: "simulation", scope_id: "other-world" };
  assert.throws(() => runRalmCpuTask({
    task_id: "task:wrong-scope", scope: otherScope, rsu_ids: ["entity:world-01"]
  }, { rsuStore: store() }), /not found/);
});

test("rejects malformed and over-budget requests", () => {
  assert.throws(() => runRalmCpuTask({}, { rsuStore: store() }), /task_id/);
  assert.throws(() => runRalmCpuTask({ task_id: "task:bad", scope, rsu_ids: new Array(101).fill("entity:x") }, { rsuStore: store() }), /at most 100/);
});
