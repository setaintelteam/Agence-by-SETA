import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { validateRegistryInvariants, summarizeRegistry } from "../src/governance/sf-master-registry.mjs";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/sf-master-task-registry/1.0.0.schema.json");
const fixture = readJson("../examples/sf-master/registry-synthetic-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
const invariantResult = validateRegistryInvariants(fixture);
assert.equal(invariantResult.valid, true, JSON.stringify(invariantResult.errors));
const summary = summarizeRegistry(fixture);
assert.equal(summary.total, 1);
assert.equal(summary.accepted, 0);
assert.equal(summary.counts.REGISTERED, 1);

const malformed = structuredClone(fixture);
malformed.tasks[0].task_id = "github-issue-37";
assert.equal(validate(malformed), false);

const duplicate = structuredClone(fixture);
duplicate.tasks.push(structuredClone(duplicate.tasks[0]));
assert.equal(validateRegistryInvariants(duplicate).valid, false);

const missingDependency = structuredClone(fixture);
missingDependency.tasks[0].dependencies = ["sfmt-missing-001"];
assert.equal(validateRegistryInvariants(missingDependency).valid, false);

const cycle = structuredClone(fixture);
cycle.tasks[0].dependencies = ["sfmt-synthetic-002"];
cycle.tasks.push({ ...structuredClone(fixture.tasks[0]), task_id: "sfmt-synthetic-002", dependencies: ["sfmt-synthetic-001"] });
assert.equal(validateRegistryInvariants(cycle).valid, false);

const prematureAcceptance = structuredClone(fixture);
prematureAcceptance.tasks[0].status = "ACCEPTED";
assert.equal(validate(prematureAcceptance), false);

const duplicateAlias = structuredClone(fixture);
duplicateAlias.tasks[0].duplicate_of = "sfmt-synthetic-001";
assert.equal(validateRegistryInvariants(duplicateAlias).valid, false);

console.log("SF-MASTER registry schema and invariant checks passed.");
