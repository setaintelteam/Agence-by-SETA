import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });

const atlasSchema = readJson("../schemas/atlas/resource-envelope/1.0.0.schema.json");
const atlasFixture = readJson("../examples/atlas/resource-envelope-synthetic-1.0.0.json");
const validateAtlas = ajv.compile(atlasSchema);
assert.equal(validateAtlas(atlasFixture), true, JSON.stringify(validateAtlas.errors));

const liveAtlas = structuredClone(atlasFixture);
liveAtlas.execution_mode = "live";
assert.equal(validateAtlas(liveAtlas), false, "live mode must be rejected by the simulation-only schema");
const physicalAtlas = structuredClone(atlasFixture);
physicalAtlas.accelerator.physical_device_required = true;
assert.equal(validateAtlas(physicalAtlas), false, "fixture cannot claim physical hardware");
const durableAtlas = structuredClone(atlasFixture);
durableAtlas.resources.durable_storage_bytes = 1;
assert.equal(validateAtlas(durableAtlas), false, "unqualified durable storage must be rejected");
const unboundedAtlas = structuredClone(atlasFixture);
unboundedAtlas.resources.max_fanout = 1000000000;
assert.equal(validateAtlas(unboundedAtlas), false, "unbounded fanout must be rejected");

const sfSchema = readJson("../schemas/sf-001/qualification-fixture/1.0.0.schema.json");
const sfFixture = readJson("../examples/sf-001/synthetic-qualification-smoke-1.0.0.json");
const validateSf = ajv.compile(sfSchema);
assert.equal(validateSf(sfFixture), true, JSON.stringify(validateSf.errors));

const privateDataSf = structuredClone(sfFixture);
privateDataSf.synthetic_only = false;
assert.equal(validateSf(privateDataSf), false, "non-synthetic data must be rejected");
const unmarkedRecord = structuredClone(sfFixture);
unmarkedRecord.records[0].fixture_marker = false;
assert.equal(validateSf(unmarkedRecord), false, "every record must carry fixture marker");

const ids = sfFixture.records.map((record) => record.synthetic_record_id);
const idempotencyKeys = sfFixture.records.map((record) => record.idempotency_key);
assert.equal(new Set(ids).size, ids.length, "synthetic record identifiers must be unique");
assert.equal(new Set(idempotencyKeys).size, idempotencyKeys.length, "idempotency keys must be unique in the smoke fixture");
for (const record of sfFixture.records) {
  assert.match(record.tenant_id, /^tenant-synthetic-/);
  assert.match(record.canonical_payload_digest, /^sha256:/);
}

console.log("Sprint 018 ATLAS and SF-001 schemas, fixtures and negative cases passed.");
