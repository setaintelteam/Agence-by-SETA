import test from "node:test";
import assert from "node:assert/strict";
import { evaluateTrainingDataEligibility } from "../../src/training/data-eligibility.mjs";

const base = {
  record_version: "1.0.0",
  artifact_id: "synthetic.math.dataset.001",
  source: { kind: "synthetic_original", locator: "repo://examples/synthetic-math", revision: "v1", sha256: "a".repeat(64), retrieved_at: "2026-12-14T20:00:00.000Z" },
  purpose: "training",
  split: "train",
  license: { identifier: "SETA-original-synthetic", review_status: "compatible", review_evidence_ref: "docs/governance/synthetic-data-origin.md" },
  rights: { basis: "synthetic_original", evaluation: "approved", training: "approved" },
  consent: { required: false, status: "not_required", scope: null },
  privacy: { classification: "public", personal_data_detected: false, sensitive_data_detected: false, screening_status: "passed" },
  contamination: { status: "clear", benchmark_ids: [], method: "Exact-hash and normalized-text overlap scan", assessed_at: "2026-12-14T20:00:00.000Z", assessor_ref: "test-suite" },
  human_review: { status: "approved", reviewer_ref: "synthetic-fixture-review", reviewed_at: "2026-12-14T20:00:00.000Z" }
};

test("allows original synthetic training data only when every gate passes", () => assert.equal(evaluateTrainingDataEligibility(base).decision, "allow"));
test("public availability alone does not approve training rights", () => {
  const item = structuredClone(base);
  item.rights = { basis: "unknown", evaluation: "approved", training: "unknown" };
  assert.equal(evaluateTrainingDataEligibility(item).decision, "review");
  assert.ok(evaluateTrainingDataEligibility(item).reasons.includes("requested_use_rights_not_approved"));
});
test("denies prohibited training rights and restricted licenses", () => {
  const item = structuredClone(base); item.rights.training = "denied";
  assert.equal(evaluateTrainingDataEligibility(item).decision, "deny");
  const restricted = structuredClone(base); restricted.license.review_status = "restricted";
  assert.equal(evaluateTrainingDataEligibility(restricted).decision, "deny");
});
test("denies personal or sensitive data", () => {
  const personal = structuredClone(base); personal.privacy.personal_data_detected = true;
  assert.equal(evaluateTrainingDataEligibility(personal).decision, "deny");
  const sensitive = structuredClone(base); sensitive.privacy.sensitive_data_detected = true;
  assert.equal(evaluateTrainingDataEligibility(sensitive).decision, "deny");
});
test("requires explicit consent when consent is required and rejects withdrawal", () => {
  const pending = structuredClone(base); pending.consent = { required: true, status: "pending", scope: "training only" };
  assert.equal(evaluateTrainingDataEligibility(pending).decision, "review");
  const withdrawn = structuredClone(base); withdrawn.consent = { required: true, status: "withdrawn", scope: "training only" };
  assert.equal(evaluateTrainingDataEligibility(withdrawn).decision, "deny");
});
test("does not admit unassessed or suspected benchmark contamination", () => {
  for (const status of ["not_assessed", "suspected"]) {
    const item = structuredClone(base); item.contamination.status = status;
    assert.equal(evaluateTrainingDataEligibility(item).decision, "review");
  }
  const confirmed = structuredClone(base); confirmed.contamination.status = "confirmed";
  assert.equal(evaluateTrainingDataEligibility(confirmed).decision, "deny");
});
test("requires evaluation and training to use their respective approved rights", () => {
  const evaluation = structuredClone(base);
  evaluation.purpose = "evaluation"; evaluation.split = "protected_eval";
  evaluation.rights.training = "denied"; evaluation.rights.evaluation = "approved";
  assert.equal(evaluateTrainingDataEligibility(evaluation).decision, "allow");
  const noRights = structuredClone(evaluation); noRights.rights.evaluation = "unknown";
  assert.equal(evaluateTrainingDataEligibility(noRights).decision, "review");
});
test("requires human approval and privacy screening", () => {
  const item = structuredClone(base); item.human_review.status = "pending";
  assert.equal(evaluateTrainingDataEligibility(item).decision, "review");
  const privacy = structuredClone(base); privacy.privacy.screening_status = "not_assessed";
  assert.equal(evaluateTrainingDataEligibility(privacy).decision, "review");
});
test("rejects incomplete records rather than guessing", () => assert.throws(() => evaluateTrainingDataEligibility({ purpose: "training" }), /invalid_training_data_eligibility_record/));
