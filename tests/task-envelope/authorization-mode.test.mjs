import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync(new URL("../../schemas/task-envelope/1.0.0.schema.json", import.meta.url), "utf8"));
const fixture = JSON.parse(readFileSync(new URL("../../examples/task-envelope/test-only-example.json", import.meta.url), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);

test("DENY authorization cannot be combined with live mode", () => {
  const candidate = { ...fixture, mode: "live", authorization: { decision: "DENY", scope: ["docs.validate"] } };
  assert.equal(validate(candidate), false);
});

test("TEST_ONLY authorization permits simulation mode", () => {
  const candidate = { ...fixture, mode: "simulation" };
  assert.equal(validate(candidate), true, JSON.stringify(validate.errors));
});

test("APPROVED authorization requires complete, bounded approval metadata", () => {
  const candidate = {
    ...fixture,
    authorization: {
      decision: "APPROVED",
      scope: ["docs.validate"],
      approver: "TEST-APPROVER-001",
      approved_at: "2026-12-09T20:00:00-05:00",
      expires_at: "2026-12-09T21:00:00-05:00"
    }
  };
  assert.equal(validate(candidate), true, JSON.stringify(validate.errors));
});

test("unknown task type characters are rejected", () => {
  const candidate = { ...fixture, task_type: "SETA docs validate" };
  assert.equal(validate(candidate), false);
});
