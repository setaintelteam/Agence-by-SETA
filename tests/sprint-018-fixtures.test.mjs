import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const atlas = readJson("../examples/atlas/resource-envelope-synthetic-1.0.0.json");
const sf001 = readJson("../examples/sf-001/synthetic-qualification-smoke-1.0.0.json");
const language = readJson("../examples/trine-trika/conformance-vectors-1.0.0.json");

test("ATLAS synthetic resource envelope is bounded and simulation-only", () => {
  assert.equal(atlas.schema_version, "1.0.0");
  assert.equal(atlas.execution_mode, "simulation");
  assert.equal(atlas.provenance.fixture, true);
  assert.equal(atlas.provenance.synthetic, true);
  assert.equal(atlas.accelerator.physical_device_required, false);
  const limits = atlas.resources;
  for (const key of ["cpu_millicores", "memory_bytes", "scratch_storage_bytes", "max_runtime_ms", "max_input_bytes", "max_output_bytes", "max_concurrency", "max_fanout"]) {
    assert.equal(Number.isSafeInteger(limits[key]), true, key);
    assert.equal(limits[key] > 0, true, key);
  }
  assert.equal(limits.durable_storage_bytes, 0);
  assert.equal(limits.max_concurrency, 1);
  assert.equal(limits.max_fanout, 1);
});

test("SF-001 smoke fixture is synthetic, uniquely keyed and ordered per tenant", () => {
  assert.equal(sf001.fixture_marker, true);
  assert.equal(sf001.synthetic_only, true);
  assert.equal(sf001.status, "illustrative_not_backend_qualified");
  assert.equal(sf001.records.length, 5);
  const ids = sf001.records.map((record) => record.synthetic_record_id);
  const idempotencyKeys = sf001.records.map((record) => record.idempotency_key);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(idempotencyKeys).size, idempotencyKeys.length);
  for (const record of sf001.records) {
    assert.equal(record.fixture_marker, true);
    assert.match(record.tenant_id, /^tenant-synthetic-/);
    assert.match(record.canonical_payload_digest, /^sha256:synthetic-/);
  }
  const byTenant = new Map();
  for (const record of sf001.records) {
    const seq = byTenant.get(record.tenant_id) ?? [];
    seq.push(record.logical_sequence);
    byTenant.set(record.tenant_id, seq);
  }
  for (const seq of byTenant.values()) {
    assert.deepEqual(seq, [...seq].sort((a, b) => a - b));
    assert.equal(new Set(seq).size, seq.length);
  }
  assert.equal(sf001.negative_cases.length >= 4, true);
});

test("TRINE balanced-ternary design vectors decode to declared integers", () => {
  const decode = (text) => [...text].reduce((value, digit) => value * 3 + ({ "-": -1, "0": 0, "+": 1 })[digit], 0);
  for (const vector of language.balanced_ternary.filter((item) => item.expected_integer !== undefined)) {
    assert.equal(decode(vector.input), vector.expected_integer, vector.id);
  }
  const invalid = language.balanced_ternary.find((item) => item.expected === "REJECT_LEXICAL");
  assert.ok(invalid);
  assert.equal([...invalid.input].some((digit) => !["-", "0", "+"].includes(digit)), true);
});

test("Kleene K3 truth tables preserve UNKNOWN", () => {
  const k3 = language.kleene_k3;
  assert.deepEqual(k3.and.UNKNOWN, { FALSE: "FALSE", UNKNOWN: "UNKNOWN", TRUE: "UNKNOWN" });
  assert.deepEqual(k3.or.UNKNOWN, { FALSE: "UNKNOWN", UNKNOWN: "UNKNOWN", TRUE: "TRUE" });
  assert.deepEqual(k3.not, { FALSE: "TRUE", UNKNOWN: "UNKNOWN", TRUE: "FALSE" });
  assert.equal(k3.and.TRUE.UNKNOWN, "UNKNOWN");
  assert.notEqual(k3.and.TRUE.UNKNOWN, "FALSE");
});

test("language fixture keeps compiler and runtime status explicitly unverified", () => {
  assert.equal(language.status, "design_vectors_not_runtime_verified");
  assert.equal(language.trine_tam.word_width_trits, 27);
  assert.equal(language.trine_tam.status, "semantics_incomplete");
  assert.equal(language.trika.status, "semantics_incomplete");
});
