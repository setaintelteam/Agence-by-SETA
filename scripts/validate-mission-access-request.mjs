import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { evaluateMissionAccess } from "../src/authorization/mission-access-evaluator.mjs";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/mission-access-request/1.0.0.schema.json");
const fixture = readJson("../examples/mission-access/approved-synthetic-request-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
assert.equal(validate(fixture), true, JSON.stringify(validate.errors));
assert.equal(evaluateMissionAccess(fixture).decision, "ALLOW");
const invalid = structuredClone(fixture);
invalid.mission.risk_score = 101;
assert.equal(validate(invalid), false);
console.log("Mission access schema and fail-closed evaluator fixture passed.");
