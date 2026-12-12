import { createHash } from "node:crypto";
import { runWorksheet, validateWorksheet } from "./arithmetic-runtime.mjs";

const ENGINE = Object.freeze({ name: "Agence Offline Worksheet Runtime", version: "1.0.0", runtime: "Node.js >=20", deterministic: true });
const MAX_INPUT_BYTES = 262144;

export function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`;
}

export function sha256(value) {
  return createHash("sha256").update(typeof value === "string" ? value : canonicalJson(value), "utf8").digest("hex");
}

function countExpressionNodes(expression) {
  if (expression === null || typeof expression !== "object") return 1;
  if (Array.isArray(expression)) return 1 + expression.reduce((sum, item) => sum + countExpressionNodes(item), 0);
  return 1 + Object.values(expression).reduce((sum, item) => sum + countExpressionNodes(item), 0);
}

function outputShape(result) {
  return {
    output_name: result.output_name,
    value: result.value,
    unit: result.unit,
    precision: result.precision
  };
}

function assertRequest(request) {
  if (!request || typeof request !== "object" || Array.isArray(request)) throw new TypeError("Replay request must be an object");
  const required = ["run_id", "worksheet", "inputs", "expected_output", "resource_bounds", "provenance", "limitations"];
  for (const key of required) if (!(key in request)) throw new TypeError(`Replay request missing ${key}`);
  if (typeof request.run_id !== "string" || !/^[a-z0-9][a-z0-9._-]{2,99}$/.test(request.run_id)) throw new TypeError("Invalid run_id");
  if (!request.resource_bounds || !Number.isSafeInteger(request.resource_bounds.max_steps)
    || request.resource_bounds.max_steps < 1 || request.resource_bounds.max_steps > 100000000) {
    throw new TypeError("max_steps must be a positive bounded integer");
  }
  if (typeof request.resource_bounds.max_seconds !== "number" || request.resource_bounds.max_seconds <= 0
    || request.resource_bounds.max_seconds > 86400) throw new TypeError("max_seconds must be in (0, 86400]");
  if (Buffer.byteLength(canonicalJson(request.inputs), "utf8") > MAX_INPUT_BYTES) throw new RangeError("Replay inputs exceed byte limit");
  if (!Array.isArray(request.limitations) || request.limitations.length > 100) throw new TypeError("limitations must be a bounded array");
  if (!request.provenance || typeof request.provenance.created_at !== "string" || typeof request.provenance.recorded_by !== "string") {
    throw new TypeError("Replay provenance requires created_at and recorded_by");
  }
}

export function executeWorksheetReplay(request) {
  assertRequest(request);
  validateWorksheet(request.worksheet);
  const steps = countExpressionNodes(request.worksheet.expression);
  if (steps > request.resource_bounds.max_steps) {
    const error = new Error("Replay exceeds max_steps before execution");
    error.code = "RESOURCE_LIMIT";
    throw error;
  }

  const started = performance.now();
  const computed = runWorksheet(request.worksheet, request.inputs);
  const elapsedMs = performance.now() - started;
  const actual = outputShape(computed);
  const matches = canonicalJson(actual) === canonicalJson(request.expected_output);
  const worksheetDigest = sha256(request.worksheet);
  const inputsDigest = sha256(request.inputs);
  const outputDigest = sha256(actual);
  const limitations = [...request.limitations];
  if (elapsedMs > request.resource_bounds.max_seconds * 1000) {
    limitations.push("Elapsed-time limit was exceeded after synchronous evaluation; this adapter cannot preempt an in-process calculation.");
  }
  return Object.freeze({
    schema_version: "1.0.0",
    run_id: request.run_id,
    status: matches ? "REPLAYED_MATCH" : "REPLAY_MISMATCH",
    workload: {
      workload_id: request.worksheet.worksheet_id,
      version: request.worksheet.version,
      kind: "worksheet",
      source_sha256: worksheetDigest
    },
    engine: ENGINE,
    inputs: request.inputs,
    expected_output: request.expected_output,
    actual_output: actual,
    resource_bounds: request.resource_bounds,
    evidence: [
      { evidence_id: `${request.run_id}:worksheet`, kind: "input_digest", description: "SHA-256 of canonical worksheet JSON.", sha256: worksheetDigest },
      { evidence_id: `${request.run_id}:inputs`, kind: "input_digest", description: "SHA-256 of canonical normalized input JSON.", sha256: inputsDigest },
      { evidence_id: `${request.run_id}:output`, kind: "output_digest", description: "SHA-256 of canonical actual output JSON.", sha256: outputDigest }
    ],
    provenance: request.provenance,
    limitations: matches ? limitations : [...limitations, "Expected and actual output differ; this run is not a successful replay."]
  });
}
