/**
 * Native parity candidate for Make scenario 7160784.
 * Mirrors its only observed filter: decision === TEST_ONLY AND test_mode === true.
 * It records a test event only; it never grants approval or authorizes execution.
 */
export async function receiveApprovalTestEvent(payload, { auditStore, clock = () => new Date() } = {}) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { status: 400, body: { decision: "DENY", reason: "object_payload_required" } };
  }
  if (payload.decision !== "TEST_ONLY" || payload.test_mode !== true) {
    return {
      status: 403,
      body: {
        decision: "DENY",
        reason: "test_only_filter_not_satisfied",
        authorization_granted: false,
        execution: "NOT_EXECUTED"
      }
    };
  }
  for (const field of ["command_id", "approver_id"]) {
    if (typeof payload[field] !== "string" || !payload[field].trim()) {
      return { status: 400, body: { decision: "DENY", reason: `missing_${field}` } };
    }
  }
  if (!auditStore || typeof auditStore.append !== "function") {
    return { status: 503, body: { decision: "DENY", reason: "audit_store_unavailable" } };
  }

  const record = {
    command_id: payload.command_id,
    actor_id: payload.approver_id,
    action: "TEST_ONLY",
    command: "APPROVAL_TEST_EVENT",
    source: "APPROVAL_GATEWAY",
    division: "00",
    status: "TEST_ONLY — NOT AUTHORIZED",
    approval_required: true,
    authorization_granted: false,
    execution: "NOT_EXECUTED",
    organization: "SREEK Forces",
    received_at: clock().toISOString()
  };

  try {
    await auditStore.append(record, { idempotencyKey: `approval-test:${payload.command_id}` });
  } catch (error) {
    return {
      status: error?.code === "DUPLICATE_RECORD" ? 409 : 503,
      body: { decision: "DENY", reason: error?.code === "DUPLICATE_RECORD" ? "duplicate_test_event" : "audit_write_failed" }
    };
  }

  return {
    status: 202,
    body: {
      decision: "TEST_EVENT_RECORDED",
      command_id: payload.command_id,
      authorization_granted: false,
      execution: "NOT_EXECUTED"
    }
  };
}
