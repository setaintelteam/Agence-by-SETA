import { validateAgentTask } from "./policy.mjs";
import { normalizeDomainMetadata, validateDomainMetadata } from "./domain-metadata.mjs";

export function validateTaskEnvelope(task) {
  const base = validateAgentTask(task);
  const errors = [...base.errors];
  if (task && Object.hasOwn(task,"domain_metadata")) {
    const domain = validateDomainMetadata(task.domain_metadata);
    if (!domain.valid) errors.push(...domain.errors.map((error)=>"domain_" + error));
  }
  return { valid:errors.length===0, errors };
}

export function normalizeTaskEnvelope(task) {
  const validation = validateTaskEnvelope(task);
  if (!validation.valid) throw new TypeError("task_envelope_invalid:" + validation.errors.join(","));
  const normalized = structuredClone(task);
  if (Object.hasOwn(normalized,"domain_metadata")) normalized.domain_metadata = normalizeDomainMetadata(normalized.domain_metadata);
  return normalized;
}
