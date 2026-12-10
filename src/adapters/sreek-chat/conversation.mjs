const DIVISIONS = new Set([
  "intelligence", "agence_network", "seta", "sreek_enterprise",
  "trine_trika", "sf001", "gobos"
]);
const OPERATIONS = new Set([
  "respond", "analyze", "arithmetic", "dispatch",
  "gobos_adaptive", "gobos_dream", "gobos_continuity"
]);

/**
 * Native intake/normalization adapter for SREEK CHAT-001.
 * This deliberately does not pretend to be an LLM. It validates and normalizes
 * requests; model-provider routing and GB-024/025/026 parity are separate work.
 */
export function normalizeConversationRequest(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { accepted: false, status: "REJECTED", errors: ["payload_must_be_object"] };
  }
  const errors = [];
  for (const key of ["request_id", "conversation_id", "message"]) {
    if (typeof payload[key] !== "string" || payload[key].trim().length === 0) {
      errors.push(`invalid_${key}`);
    }
  }
  if (!DIVISIONS.has(payload.division)) errors.push("invalid_division");
  if (!OPERATIONS.has(payload.requested_operation)) errors.push("invalid_requested_operation");
  if (payload.context !== undefined && typeof payload.context !== "string") errors.push("invalid_context");

  if (errors.length) return { accepted: false, status: "REJECTED", errors };
  return {
    accepted: true,
    status: "ACCEPTED_FOR_ROUTING",
    request: {
      request_id: payload.request_id,
      conversation_id: payload.conversation_id,
      message: payload.message,
      division: payload.division,
      context: payload.context ?? "",
      operation: payload.requested_operation
    },
    model_execution: "not_performed",
    provider: null,
    response: null,
    gobos_engines: {
      adaptive_intelligence: "not_connected",
      dream_engine: "not_connected",
      time_continuity: "not_connected"
    }
  };
}
