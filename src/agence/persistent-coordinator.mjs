import { createHash } from "node:crypto";

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  }
  return value;
}

function fingerprint(value) {
  return createHash("sha256").update(JSON.stringify(canonical(value))).digest("hex");
}

function response(status, fields = {}) {
  return {
    status,
    execution: status === "INDETERMINATE" ? "UNKNOWN" : "NOT_EXECUTED",
    ...fields
  };
}

/**
 * Persistent coordination wrapper.
 * The accepted event is written before dispatch. An accepted event without a
 * terminal event is treated as INDETERMINATE and is never automatically replayed.
 * This deliberately prefers at-most-once dispatch over automatic retry.
 */
export function createPersistentTaskCoordinator({ auditStore, dispatcher, adapterRegistry, clock = () => new Date() } = {}) {
  if (!auditStore || typeof auditStore.append !== "function" ||
      typeof auditStore.getById !== "function") throw new TypeError("auditStore append/getById are required");
  if (!dispatcher || typeof dispatcher.dispatch !== "function" ||
      typeof dispatcher.listAdapters !== "function") throw new TypeError("dispatcher is required");
  if (!adapterRegistry || typeof adapterRegistry.resolve !== "function") throw new TypeError("adapterRegistry is required");

  async function read(key) { return auditStore.getById(key); }

  return Object.freeze({
    async submit(envelope, { authenticatedPrincipalId, adapterVersion, contractVersion = "1.0.0" } = {}) {
      if (!envelope || typeof envelope !== "object" || !envelope.actor ||
          typeof envelope.actor.principal_id !== "string" ||
          typeof envelope.idempotency_key !== "string" || !envelope.idempotency_key.trim()) {
        return response("REJECTED", { error: "invalid_coordination_envelope" });
      }
      if (authenticatedPrincipalId !== envelope.actor.principal_id) {
        return response("REJECTED", { error: "actor_authentication_mismatch" });
      }
      if (envelope.mode !== "test") {
        return response("REJECTED", { error: "test_only_mode_required" });
      }
      if (envelope.authorization?.decision !== "TEST_ONLY") {
        return response("REJECTED", { error: "test_only_authorization_required" });
      }
      if (typeof adapterVersion !== "string" || !adapterVersion) {
        return response("REJECTED", { error: "adapter_version_required" });
      }
      const contract = adapterRegistry.resolve({
        taskType: envelope.task_type, version: adapterVersion, contractVersion
      });
      if (!contract) return response("REJECTED", { error: "adapter_contract_version_not_registered" });
      const dispatcherAdapter = dispatcher.listAdapters().find(item => item.task_type === envelope.task_type);
      if (!dispatcherAdapter || dispatcherAdapter.version !== contract.version) {
        return response("REJECTED", { error: "dispatcher_adapter_version_mismatch" });
      }
      const sameSet = (left = [], right = []) => {
        if (left.length !== right.length) return false;
        const sortedRight = [...right].sort();
        return [...left].sort().every((item, index) => item === sortedRight[index]);
      };
      if (!sameSet(dispatcherAdapter.required_capabilities, contract.requiredCapabilities) ||
          !sameSet(dispatcherAdapter.supported_modes, contract.supportedModes)) {
        return response("REJECTED", { error: "adapter_contract_metadata_mismatch" });
      }
      if (!contract.supportedModes.includes(envelope.mode)) {
        return response("REJECTED", { error: "adapter_contract_mode_not_supported" });
      }

      const actor = envelope.actor.principal_id;
      const baseKey = `task:${actor}:${envelope.idempotency_key}`;
      const acceptedKey = `${baseKey}:accepted`;
      const terminalKey = `${baseKey}:terminal`;
      const requestFingerprint = fingerprint({ envelope, adapterVersion, contractVersion });
      const existingAccepted = await read(acceptedKey);
      const existingTerminal = await read(terminalKey);

      const acceptedRecordMatches = existingAccepted &&
        existingAccepted.record.event_type === "agence.task.accepted" &&
        existingAccepted.record.task_id === envelope.task_id &&
        existingAccepted.record.actor_id === actor &&
        existingAccepted.record.adapter_version === adapterVersion &&
        existingAccepted.record.contract_version === contractVersion &&
        existingAccepted.record.request_fingerprint === requestFingerprint;
      if (existingAccepted && !acceptedRecordMatches) {
        return response("CONFLICT", { error: "idempotency_event_metadata_mismatch", task_id: envelope.task_id });
      }
      if (existingTerminal && !acceptedRecordMatches) {
        return response("INDETERMINATE", {
          task_id: envelope.task_id,
          error: "terminal_event_without_matching_accepted_event",
          recovery: "MANUAL_LEDGER_REVIEW_REQUIRED"
        });
      }
      if (existingTerminal) {
        const terminal = existingTerminal.record;
        if (terminal.event_type !== "agence.task.terminal" ||
            terminal.task_id !== envelope.task_id ||
            terminal.actor_id !== actor ||
            terminal.request_fingerprint !== requestFingerprint ||
            !terminal.result || typeof terminal.result !== "object" ||
            typeof terminal.result.status !== "string") {
          return response("INDETERMINATE", {
            task_id: envelope.task_id,
            error: "terminal_event_metadata_invalid",
            recovery: "MANUAL_LEDGER_REVIEW_REQUIRED"
          });
        }
        return {
          ...terminal.result,
          replayed: true,
          persistence: "TERMINAL_EVENT_CONFIRMED"
        };
      }
      if (existingAccepted) {
        return response("INDETERMINATE", {
          task_id: envelope.task_id,
          error: "accepted_event_exists_without_terminal_event",
          recovery: "REVIEW_REQUIRED_NO_AUTOMATIC_REDISPATCH",
          persistence: "ACCEPTED_EVENT_CONFIRMED"
        });
      }

      const acceptedRecord = {
        event_type: "agence.task.accepted",
        task_id: envelope.task_id,
        actor_id: actor,
        task_type: envelope.task_type,
        adapter_version: adapterVersion,
        contract_version: contractVersion,
        request_fingerprint: requestFingerprint,
        accepted_at: clock().toISOString(),
        dispatch_state: "NOT_STARTED"
      };
      try {
        await auditStore.append(acceptedRecord, { idempotencyKey: acceptedKey });
      } catch (error) {
        const racedAccepted = await read(acceptedKey);
        if (racedAccepted) {
          if (racedAccepted.record.request_fingerprint !== requestFingerprint) {
            return response("CONFLICT", { error: "idempotency_key_payload_conflict", task_id: envelope.task_id });
          }
          return response("INDETERMINATE", {
            task_id: envelope.task_id,
            error: "coordination_claim_already_exists",
            recovery: "REVIEW_REQUIRED_NO_AUTOMATIC_REDISPATCH"
          });
        }
        return response("REJECTED", { task_id: envelope.task_id, error: "accepted_event_write_failed" });
      }

      let result;
      try {
        result = await dispatcher.dispatch(envelope, { authenticatedPrincipalId });
      } catch (error) {
        result = {
          task_id: envelope.task_id,
          status: "INDETERMINATE",
          execution: "UNKNOWN",
          execution_mode: envelope.mode,
          simulated: true,
          side_effects_performed: "not_verified",
          error: { code: "dispatcher_exception", message: error instanceof Error ? error.message : "unknown" }
        };
      }

      const terminalRecord = {
        event_type: "agence.task.terminal",
        task_id: envelope.task_id,
        actor_id: actor,
        request_fingerprint: requestFingerprint,
        terminal_at: clock().toISOString(),
        result
      };
      try {
        await auditStore.append(terminalRecord, { idempotencyKey: terminalKey });
      } catch {
        return response("INDETERMINATE", {
          task_id: envelope.task_id,
          error: "terminal_event_write_failed_after_dispatch",
          recovery: "RECONCILE_DISPATCH_RESULT_BEFORE_ANY_RETRY",
          dispatch_result: result,
          persistence: "ACCEPTED_EVENT_ONLY"
        });
      }
      return { ...result, replayed: false, persistence: "TERMINAL_EVENT_CONFIRMED" };
    }
  });
}
