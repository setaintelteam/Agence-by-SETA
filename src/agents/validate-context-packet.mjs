const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const levels = ["public", "internal", "confidential", "restricted"];

export function validateContextPacket(packet, policy = {}) {
  const errors = [];
  const now = policy.now ?? Date.now();
  if (!isRecord(packet)) return { valid: false, errors: ["context_packet_object_required"], accepted_item_ids: [], authorization_established: false };
  for (const field of ["packet_id", "task_id", "root_trace_id", "owner_agent_instance_id"]) {
    if (typeof packet[field] !== "string" || !packet[field].trim()) errors.push("missing_or_invalid_" + field);
  }
  if (packet.schema_version !== "1.0.0") errors.push("unsupported_context_packet_version");
  if (!levels.includes(packet.classification)) errors.push("invalid_packet_classification");
  const created = Date.parse(packet.created_at);
  const expires = Date.parse(packet.expires_at);
  if (!Number.isFinite(created) || !Number.isFinite(expires) || expires <= created) errors.push("invalid_packet_time_window");
  else {
    if (created > now) errors.push("packet_created_in_future");
    if (expires <= now) errors.push("packet_expired");
    if (policy.maxLifetimeMs !== undefined && expires - created > policy.maxLifetimeMs) errors.push("packet_lifetime_exceeds_policy");
  }
  if (!Array.isArray(packet.items) || packet.items.length > (policy.maxItems ?? 256)) errors.push("invalid_packet_items");
  const ids = new Set();
  const accepted = [];
  for (const [index, item] of (Array.isArray(packet.items) ? packet.items : []).entries()) {
    if (!isRecord(item)) { errors.push(`item_${index}_not_object`); continue; }
    if (typeof item.item_id !== "string" || !item.item_id || ids.has(item.item_id)) errors.push(`item_${index}_duplicate_or_missing_id`);
    else ids.add(item.item_id);
    for (const field of ["source_ref", "source_kind", "content_digest", "sensitivity", "trust", "retrieved_at"]) {
      if (typeof item[field] !== "string" || !item[field]) errors.push(`item_${index}_missing_${field}`);
    }
    if (!/^sha256:[a-f0-9]{64}$/.test(item.content_digest ?? "")) errors.push(`item_${index}_invalid_digest`);
    if (!levels.includes(item.sensitivity)) errors.push(`item_${index}_invalid_sensitivity`);
    if (levels.indexOf(item.sensitivity) > levels.indexOf(packet.classification)) errors.push(`item_${index}_classification_exceeds_packet`);
    if (!["user_input", "repository", "document", "tool_result", "agent_output", "public_source"].includes(item.source_kind)) errors.push(`item_${index}_invalid_source_kind`);
    if (!["untrusted", "reviewed", "verified_source"].includes(item.trust)) errors.push(`item_${index}_invalid_trust`);
    if (item.trust === "verified_source" && policy.allowVerifiedSource !== true) errors.push(`item_${index}_verified_source_not_permitted`);
    if (typeof item.retrieved_at !== "string" || !Number.isFinite(Date.parse(item.retrieved_at)) || Date.parse(item.retrieved_at) > now) errors.push(`item_${index}_invalid_retrieval_time`);
    if (typeof item.redacted !== "boolean") errors.push(`item_${index}_redaction_status_required`);
    if (["confidential", "restricted"].includes(item.sensitivity) && item.redacted !== true) errors.push(`item_${index}_sensitive_item_must_be_redacted`);
    if (Object.hasOwn(item, "content") || Object.hasOwn(item, "raw_text") || Object.hasOwn(item, "secret")) errors.push(`item_${index}_inline_content_forbidden`);
    if (typeof item.item_id === "string" && item.item_id) accepted.push(item.item_id);
  }
  return { valid: errors.length === 0, errors, accepted_item_ids: errors.length === 0 ? accepted : [], item_count: Array.isArray(packet.items) ? packet.items.length : 0, authorization_established: false, result_kind: "context_provenance_validation_only" };
}
