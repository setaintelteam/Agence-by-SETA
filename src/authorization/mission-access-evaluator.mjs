const CAPABILITIES = new Set(["research_agent", "extended_model_context", "multi_model_evaluation", "isolated_simulation", "reserved_compute", "private_knowledge_base"]);

export function evaluateMissionAccess(request) {
  if (!request || request.request_version !== "1.0.0" || !CAPABILITIES.has(request.requested_capability)
    || typeof request.principal_authorized !== "boolean" || typeof request.consent_confirmed !== "boolean"
    || !request.mission || !Array.isArray(request.mission.evidence_refs)) {
    throw new TypeError("invalid_mission_access_request");
  }

  const reasons = [];
  const deny = (code) => Object.freeze({ decision: "DENY", request_id: request.request_id, capability: request.requested_capability, reason_codes: [code], policy_version: "1.0.0" });
  if (!request.principal_authorized) return deny("PRINCIPAL_NOT_AUTHORIZED");
  if (!request.consent_confirmed) return deny("CONSENT_NOT_CONFIRMED");
  if (request.license_status === "restricted") return deny("LICENSE_RESTRICTED");
  if (request.safety_gate === "blocked") return deny("SAFETY_GATE_BLOCKED");
  if (request.safeguards_status === "insufficient") return deny("SAFEGUARDS_INSUFFICIENT");
  if (request.mission.review_status === "rejected") return deny("MISSION_REJECTED");
  if (request.mission.risk_score > 60) return deny("RISK_EXCEEDS_GRANT_LIMIT");

  if (request.license_status !== "compatible") reasons.push("LICENSE_REVIEW_REQUIRED");
  if (request.safety_gate !== "clear") reasons.push("SAFETY_REVIEW_REQUIRED");
  if (request.safeguards_status !== "satisfied") reasons.push("SAFEGUARDS_REVIEW_REQUIRED");
  if (request.mission.review_status !== "approved") reasons.push("MISSION_REVIEW_NOT_APPROVED");
  if (request.mission.evidence_refs.length === 0 || request.mission.evidence_quality_score < 60) reasons.push("INSUFFICIENT_EVIDENCE");
  if (request.mission.public_benefit_score < 50) reasons.push("PUBLIC_BENEFIT_NOT_ESTABLISHED");
  if (request.mission.feasibility_score < 50) reasons.push("FEASIBILITY_NOT_ESTABLISHED");
  if (request.mission.risk_score > 30) reasons.push("ADDITIONAL_RISK_REVIEW_REQUIRED");
  if (!request.resources_available) reasons.push("RESOURCES_UNAVAILABLE");
  if (["confidential", "restricted"].includes(request.data_class)) reasons.push("SENSITIVE_DATA_REVIEW_REQUIRED");

  if (reasons.length > 0) return Object.freeze({
    decision: "REVIEW",
    request_id: request.request_id,
    capability: request.requested_capability,
    reason_codes: Object.freeze(reasons),
    policy_version: "1.0.0"
  });

  return Object.freeze({
    decision: "ALLOW",
    request_id: request.request_id,
    capability: request.requested_capability,
    reason_codes: Object.freeze(["ALL_MISSION_GATES_SATISFIED"]),
    policy_version: "1.0.0"
  });
}
