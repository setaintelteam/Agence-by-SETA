const REVIEW = "review";
const DENY = "deny";
const ALLOW = "allow";

function decision(status, reasons, purpose) {
  return Object.freeze({ decision: status, purpose, reasons: Object.freeze(reasons) });
}

export function evaluateTrainingDataEligibility(record) {
  if (!record || record.record_version !== "1.0.0" || !record.purpose || !record.rights
    || !record.license || !record.consent || !record.privacy || !record.contamination || !record.human_review) {
    throw new TypeError("invalid_training_data_eligibility_record");
  }
  const purpose = record.purpose;
  const requestedRight = purpose === "training" ? record.rights.training
    : purpose === "evaluation" ? record.rights.evaluation : null;
  const reasons = [];

  if (record.rights.basis === "prohibited" || requestedRight === "denied"
    || record.license.review_status === "restricted" || record.consent.status === "withdrawn"
    || record.privacy.classification === "restricted" || record.privacy.personal_data_detected
    || record.privacy.sensitive_data_detected || record.privacy.screening_status === "failed"
    || record.contamination.status === "confirmed" || record.human_review.status === "rejected") {
    if (record.rights.basis === "prohibited") reasons.push("rights_basis_prohibited");
    if (requestedRight === "denied") reasons.push("requested_use_rights_denied");
    if (record.license.review_status === "restricted") reasons.push("license_restricted");
    if (record.consent.status === "withdrawn") reasons.push("consent_withdrawn");
    if (record.privacy.classification === "restricted") reasons.push("restricted_data_classification");
    if (record.privacy.personal_data_detected) reasons.push("personal_data_detected");
    if (record.privacy.sensitive_data_detected) reasons.push("sensitive_data_detected");
    if (record.privacy.screening_status === "failed") reasons.push("privacy_screening_failed");
    if (record.contamination.status === "confirmed") reasons.push("benchmark_contamination_confirmed");
    if (record.human_review.status === "rejected") reasons.push("human_review_rejected");
    return decision(DENY, reasons, purpose);
  }

  if (record.license.review_status !== "compatible") reasons.push("license_compatibility_not_approved");
  if (record.rights.basis === "unknown") reasons.push("rights_basis_unknown");
  if (purpose !== "research_only" && requestedRight !== "approved") reasons.push("requested_use_rights_not_approved");
  if (record.consent.required && record.consent.status !== "granted") reasons.push("required_consent_not_granted");
  if (!record.consent.required && !["not_required", "granted"].includes(record.consent.status)) reasons.push("consent_status_unresolved");
  if (record.privacy.screening_status !== "passed") reasons.push("privacy_screening_not_passed");
  if (["not_assessed", "suspected"].includes(record.contamination.status)) reasons.push("benchmark_contamination_not_cleared");
  if (record.contamination.status === "not_applicable" && purpose !== "research_only") reasons.push("contamination_not_applicable_for_selected_use");
  if (record.human_review.status !== "approved") reasons.push("human_review_not_approved");
  if (purpose === "training" && record.split !== "train" && record.split !== "not_applicable") reasons.push("non_training_split");
  if (purpose === "evaluation" && record.split === "train") reasons.push("training_split_cannot_be_evaluation_set");

  if (reasons.length) return decision(REVIEW, reasons, purpose);
  return decision(ALLOW, ["rights_privacy_contamination_and_review_gates_passed"], purpose);
}
