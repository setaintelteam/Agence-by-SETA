import { createHash } from "node:crypto";
import { runWorksheet, validateWorksheet } from "./arithmetic-runtime.mjs";

const MAX_DEPTH = 32;
const MAX_NODES = 256;
const ENGINE_NAME = "Agence Offline Worksheet Runtime";
const ENGINE_VERSION = "1.0.0";

function canonicalize(value) {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonicalize(value[key])]));
  }
  if (typeof value === "number" && !Number.isFinite(value)) {
    throw new TypeError("Replay values must contain only finite numbers");
  }
  return value;
}

function canonicalJson(value) {
  return JSON.stringify(canonicalize(value));
}

function sha256(value) {
  return createHash("sha256").update(typeof value === "string" ? value : canonicalJson(value)).digest("hex");
}

function outputProjection(result) {
  return { output_name: result.output_name, value: result.value, unit: result.unit, precision: result.precision };
}

/**
 * Re-run a declarative offline worksheet and compare its result with a supplied
 * expected output. This is a computation replay, not a theorem prover.
 */
export function replayWorksheet({ worksheet, inputs, expectedOutput, recordedBy = "Agence computation replay adapter" }) {
  validateWorksheet(worksheet);
  if (expectedOutput === null || typeof expectedOutput !== "object" || Array.isArray(expectedOutput)) {
    throw new TypeError("expectedOutput must be an object");
  }
  if (typeof recordedBy !== "string" || recordedBy.trim().length === 0) {
    throw new TypeError("recordedBy must be a non-empty string");
  }

  const result = runWorksheet(worksheet, inputs);
  const actualOutput = outputProjection(result);
  const matches = canonicalJson(actualOutput) === canonicalJson(expectedOutput);
  const inputDigest = sha256(inputs);
  const outputDigest = sha256(actualOutput);

  return {
    schema_version: "1.0.0",
    run_id: `worksheet-replay-${worksheet.worksheet_id.replace(/[^a-z0-9._-]/g, "-")}`,
    status: matches ? "REPLAYED_MATCH" : "REPLAY_MISMATCH",
    workload: { workload_id: worksheet.worksheet_id, version: worksheet.version, kind: "worksheet", source_sha256: sha256(worksheet) },
    engine: { name: ENGINE_NAME, version: ENGINE_VERSION, runtime: process.version, deterministic: true },
    inputs: canonicalize(inputs),
    expected_output: canonicalize(expectedOutput),
    actual_output: actualOutput,
    resource_bounds: { max_depth: MAX_DEPTH, max_nodes: MAX_NODES },
    evidence: [
      { evidence_id: "worksheet-input-digest", kind: "input_digest", description: "SHA-256 of canonical worksheet inputs.", sha256: inputDigest },
      { evidence_id: "worksheet-output-digest", kind: "output_digest", description: "SHA-256 of canonical computed output.", sha256: outputDigest }
    ],
    provenance: { created_at: new Date().toISOString(), recorded_by: recordedBy, source_revision: `${worksheet.worksheet_id}@${worksheet.version}` },
    limitations: matches
      ? ["A matching replay confirms this bounded worksheet calculation only; it is not a formal proof of a broader proposition."]
      : ["Replay output differs from the expected output; inspect the recorded values and do not promote the result to PROVEN."]
  };
}
