import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/funding-opportunity-register/1.0.0.schema.json");
const fixture = readJson("../examples/funding/opportunity-register-synthetic-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

function check(value) {
  const errors = [];
  if (!validate(value)) errors.push(...(validate.errors ?? []));
  const seen = new Set();
  for (const item of value.opportunities ?? []) {
    if (seen.has(item.opportunity_id)) errors.push({ message: "duplicate opportunity ID" });
    seen.add(item.opportunity_id);
    if (["UPCOMING", "PASSED"].includes(item.deadline_status) && !item.deadline_at) errors.push({ message: "deadline timestamp required" });
    if (item.decision === "GO" && (item.fit_status !== "STRONG" || item.notice_status !== "OPEN" || !["UPCOMING", "NO_FIXED_DEADLINE"].includes(item.deadline_status) || !item.verification_evidence.length)) errors.push({ message: "GO gate not satisfied" });
  }
  return errors;
}

test("accepts synthetic unverified leads without claiming eligibility", () => {
  assert.deepEqual(check(fixture), []);
});
test("rejects duplicate opportunity IDs", () => {
  const copy = structuredClone(fixture);
  copy.opportunities.push(structuredClone(copy.opportunities[0]));
  assert.ok(check(copy).length > 0);
});
test("rejects GO when fit or notice evidence is insufficient", () => {
  const copy = structuredClone(fixture);
  copy.opportunities[0].decision = "GO";
  assert.ok(check(copy).length > 0);
});
test("rejects GO when the deadline has passed", () => {
  const copy = structuredClone(fixture);
  copy.opportunities[0].fit_status = "STRONG";
  copy.opportunities[0].notice_status = "OPEN";
  copy.opportunities[0].deadline_status = "PASSED";
  copy.opportunities[0].deadline_at = "2026-12-01T00:00:00Z";
  copy.opportunities[0].decision = "GO";
  assert.ok(check(copy).length > 0);
});
test("requires a timestamp for an upcoming deadline", () => {
  const copy = structuredClone(fixture);
  copy.opportunities[0].deadline_status = "UPCOMING";
  copy.opportunities[0].deadline_at = null;
  assert.ok(check(copy).length > 0);
});
test("rejects malformed official URLs", () => {
  const copy = structuredClone(fixture);
  copy.opportunities[0].official_url = "not-a-url";
  assert.ok(check(copy).length > 0);
});
