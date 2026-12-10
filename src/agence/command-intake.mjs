const REQUIRED_FIELDS = ["command_id", "actor_id", "source", "division", "action", "command"];

function nonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Native SF-MOD-001 command intake.
 * auditStore.append(record, { idempotencyKey }) must be backed by durable,
 * append-only storage in production. This function never executes commands.
 */
export async function receiveCommand(payload, { auditStore, clock = () => new Date() } = {}) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { status: 400, body: { module_id: "SF-MOD-001", contract_version: "1.0.0", error: "object_payload_required" } };
  }
  const missing = REQUIRED_FIELDS.filter(key => !nonEmpty(payload[key]));
  if (missing.length) {
    return { status: 400, body: { module_id: "SF-MOD-001", contract_version: "1.0.0", error: "required_fields_missing", fields: missing } };
  }
  if (!auditStore || typeof auditStore.append !== "function") {
    return { status: 503, body: { module_id: "SF-MOD-001", contract_version: "1.0.0", error: "durable_audit_store_unavailable" } };
  }

  const record = Object.freeze({
    command_id: payload.command_id,
    actor_id: payload.actor_id,
    source: payload.source,
    division: payload.division,
    action: payload.action,
    command: payload.command,
    organization: payload.organization ?? null,
    approval_required: true,
    status: "RECEIVED — PENDING APPROVAL",
    execution: "NOT_EXECUTED",
    received_at: clock().toISOString()
  });

  try {
    await auditStore.append(record, { idempotencyKey: payload.command_id });
  } catch (error) {
    const duplicate = error?.code === "DUPLICATE_RECORD";
    return {
      status: duplicate ? 409 : 503,
      body: {
        module_id: "SF-MOD-001",
        contract_version: "1.0.0",
        command_id: payload.command_id,
        error: duplicate ? "duplicate_command_id" : "audit_record_write_failed"
      }
    };
  }

  return {
    status: 202,
    body: {
      module_id: "SF-MOD-001",
      contract_version: "1.0.0",
      command_id: payload.command_id,
      status: "RECEIVED_PENDING_APPROVAL",
      approval_required: true,
      execution: "NOT_EXECUTED",
      message: "Command recorded for review. No operation was executed."
    }
  };
}
