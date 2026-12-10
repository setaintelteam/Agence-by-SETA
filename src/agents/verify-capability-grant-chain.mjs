import { verifyCapabilityGrant } from "./verify-capability-grant.mjs";

const isSubset = (child, parent) => Array.isArray(child) && Array.isArray(parent) &&
  child.every((value) => parent.includes(value));

/**
 * Verify an ordered root-to-leaf chain of signed grants.
 * Every link is independently signature/revocation checked, then attenuated
 * against the immediately preceding verified grant. This is not dispatch auth.
 */
export function verifyCapabilityGrantChain(grants, trust = {}, policy = {}) {
  const errors = [];
  if (!Array.isArray(grants) || grants.length === 0) {
    return { valid: false, errors: ["grant_chain_required"], verified_grant_ids: [], authorization_established: false };
  }

  const verified = [];
  const seen = new Set();
  for (let index = 0; index < grants.length; index += 1) {
    const grant = grants[index];
    const payload = grant?.payload;
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      errors.push(`grant_${index}_payload_invalid`);
      continue;
    }
    if (typeof payload.grant_id !== "string" || !payload.grant_id || seen.has(payload.grant_id)) {
      errors.push(`grant_${index}_duplicate_or_missing_id`);
    } else {
      seen.add(payload.grant_id);
    }

    const result = verifyCapabilityGrant(grant, trust, policy);
    if (!result.valid) errors.push(...result.errors.map((error) => `grant_${index}:${error}`));
    verified.push({ grant, result });
  }

  if (verified.length > 0) {
    const root = verified[0].grant?.payload;
    if (root?.parent_grant_id !== undefined || root?.parent_agent_instance_id !== undefined || root?.parent_task_id !== undefined) {
      errors.push("root_grant_must_not_claim_parent");
    }
  }

  for (let index = 1; index < verified.length; index += 1) {
    const parent = verified[index - 1].grant?.payload;
    const child = verified[index].grant?.payload;
    if (!parent || !child) {
      errors.push(`grant_${index}_lineage_payload_missing`);
      continue;
    }
    if (child.parent_grant_id !== parent.grant_id) errors.push(`grant_${index}_parent_grant_mismatch`);
    if (child.parent_agent_instance_id !== parent.subject_agent_instance_id) errors.push(`grant_${index}_parent_agent_mismatch`);
    if (child.parent_task_id !== parent.task_id) errors.push(`grant_${index}_parent_task_mismatch`);
    if (child.subject_agent_instance_id === parent.subject_agent_instance_id) errors.push(`grant_${index}_subject_must_be_distinct`);
    if (!isSubset(child.capability_refs, parent.capability_refs)) errors.push(`grant_${index}_capability_escalation`);
    if (!isSubset(child.scope?.operation_ids, parent.scope?.operation_ids)) errors.push(`grant_${index}_operation_scope_escalation`);
    if (!isSubset(child.scope?.resource_ids, parent.scope?.resource_ids)) errors.push(`grant_${index}_resource_scope_escalation`);
    if (child.execution_class !== parent.execution_class) errors.push(`grant_${index}_execution_class_escalation`);

    const parentIssued = Date.parse(parent.issued_at);
    const childIssued = Date.parse(child.issued_at);
    const parentExpires = Date.parse(parent.expires_at);
    const childExpires = Date.parse(child.expires_at);
    if (Number.isFinite(parentIssued) && Number.isFinite(childIssued) && childIssued < parentIssued) {
      errors.push(`grant_${index}_issued_before_parent`);
    }
    if (Number.isFinite(parentExpires) && Number.isFinite(childExpires) && childExpires > parentExpires) {
      errors.push(`grant_${index}_expiry_exceeds_parent`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    verified_grant_ids: verified.map(({ grant }) => grant?.payload?.grant_id).filter((id) => typeof id === "string"),
    chain_depth: grants.length,
    authorization_established: false,
    result_kind: "verified_signed_grant_chain_attenuation_only"
  };
}
