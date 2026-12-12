import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/computation-run/1.0.0.schema.json");
const fixture = readJson("../examples/computation-run/worksheet-percent-replay-001.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

test("accepts a recorded computation without calling it a proof", () => {
  assert.equal(validate(fixture), true);
});

test("rejects PROVEN as a computation-run status", () => {
  assert.equal(validate({ ...fixture, status: "PROVEN" }), false);
});

test("requires deterministic engine for REPLAYED_MATCH", () => {
  const candidate = { ...fixture, status: "REPLAYED_MATCH", engine: { ...fixture.engine, deterministic: false } };
  assert.equal(validate(candidate), false);
});

test("requires limitations for replay mismatch", () => {
  assert.equal(validate({ ...fixture, status: "REPLAY_MISMATCH", limitations: [] }), false);
});

test("rejects invalid versions and malformed digests", () => {
  assert.equal(validate({ ...fixture, workload: { ...fixture.workload, version: "latest" } }), false);
  assert.equal(validate({ ...fixture, workload: { ...fixture.workload, source_sha256: "bad" } }), false);
});

test("rejects undeclared fields", () => {
  assert.equal(validate({ ...fixture, proof: true }), false);
});
