import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { evaluateMissionAccess } from "../../src/authorization/mission-access-evaluator.mjs";

const fixture = JSON.parse(await readFile(new URL("../../examples/mission-access/approved-synthetic-request-1.0.0.json", import.meta.url), "utf8"));

test("allows an approved, evidenced, low-risk mission when all gates pass", () => {
  assert.equal(evaluateMissionAccess(fixture).decision, "ALLOW");
});

test("denies missing authorization, consent, restricted license and blocked safety", () => {
  for (const patch of [
    { principal_authorized: false },
    { consent_confirmed: false },
    { license_status: "restricted" },
    { safety_gate: "blocked" },
    { safeguards_status: "insufficient" },
    { mission: { ...fixture.mission, review_status: "rejected" } },
    { mission: { ...fixture.mission, risk_score: 61 } }
  ]) assert.equal(evaluateMissionAccess({ ...fixture, ...patch }).decision, "DENY");
});

test("returns REVIEW when mission is unreviewed or evidence is insufficient", () => {
  assert.equal(evaluateMissionAccess({ ...fixture, mission: { ...fixture.mission, review_status: "unreviewed" } }).decision, "REVIEW");
  assert.equal(evaluateMissionAccess({ ...fixture, mission: { ...fixture.mission, evidence_refs: [] } }).decision, "REVIEW");
  assert.equal(evaluateMissionAccess({ ...fixture, license_status: "unknown" }).decision, "REVIEW");
});

test("returns REVIEW when resources are unavailable or data is sensitive", () => {
  assert.equal(evaluateMissionAccess({ ...fixture, resources_available: false }).decision, "REVIEW");
  assert.equal(evaluateMissionAccess({ ...fixture, data_class: "confidential" }).decision, "REVIEW");
});

test("does not allow payment or identity attributes to influence mission decision", () => {
  const withIrrelevantAttributes = { ...fixture, subscription_tier: "free", wealth: 0, popularity: 0 };
  assert.deepEqual(evaluateMissionAccess(withIrrelevantAttributes), evaluateMissionAccess(fixture));
});

test("rejects malformed request envelopes", () => {
  assert.throws(() => evaluateMissionAccess(null), /invalid_mission_access_request/);
  assert.throws(() => evaluateMissionAccess({ ...fixture, requested_capability: "root_access" }), /invalid_mission_access_request/);
});
