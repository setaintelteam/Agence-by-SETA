const TRANSITIONS = Object.freeze({
  pending: new Set(["active", "suspended", "revoked"]),
  active: new Set(["suspended", "revoked", "retired"]),
  suspended: new Set(["active", "revoked", "retired"]),
  revoked: new Set(),
  retired: new Set(),
});

/** Pure lifecycle policy helper. It does not persist records or authorize actors. */
export function transitionCredential(record, event) {
  if (!record || typeof record !== "object") throw new TypeError("credential record is required");
  if (!event || typeof event !== "object") throw new TypeError("transition event is required");
  const allowed = TRANSITIONS[record.status];
  if (!allowed) return { ok: false, reason: "unknown_current_status" };
  if (!allowed.has(event.to)) return { ok: false, reason: "transition_not_permitted" };
  if (typeof event.actorRef !== "string" || !event.actorRef.trim()) {
    return { ok: false, reason: "actor_reference_required" };
  }
  if (typeof event.reason !== "string" || !event.reason.trim() || event.reason.length > 500) {
    return { ok: false, reason: "bounded_reason_required" };
  }
  if (typeof event.at !== "string" || Number.isNaN(Date.parse(event.at))) {
    return { ok: false, reason: "valid_timestamp_required" };
  }

  const updated = { ...record, status: event.to };
  if (event.to === "revoked") updated.revoked_at = event.at;
  if (record.status === "revoked" || record.status === "retired") {
    return { ok: false, reason: "terminal_state" };
  }
  return {
    ok: true,
    credential: updated,
    auditEvent: Object.freeze({
      event_type: "credential_status_changed",
      credential_id: record.credential_id,
      from: record.status,
      to: event.to,
      actor_ref: event.actorRef,
      reason: event.reason.trim(),
      occurred_at: event.at,
    }),
  };
}

export function allowedCredentialTransitions(status) {
  return TRANSITIONS[status] ? [...TRANSITIONS[status]] : [];
}
