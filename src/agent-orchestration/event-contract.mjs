const EVENT_TYPES = new Set([
  "task.assigned","task.retry_scheduled","provider.result","task.cancelled","task.checked",
  "task.result","distributed_run.reconciled","batch.reconciled","idempotency.claimed",
  "recovery.approved","recovery.abandoned","resource.reserved","resource.consumed",
  "resource.released","authorization.denied","authorization.allowed"
]);
const SECRET_KEY = /(api.?key|access.?token|refresh.?token|password|authorization|client.?secret|private.?key)/i;

function inspect(value, depth = 0) {
  if (depth > 8) return "event_depth_exceeded";
  if (value === null || ["string","number","boolean"].includes(typeof value)) {
    if (typeof value === "number" && !Number.isFinite(value)) return "event_number_not_finite";
    if (typeof value === "string" && value.length > 8192) return "event_string_too_long";
    return null;
  }
  if (Array.isArray(value)) {
    if (value.length > 100) return "event_array_too_large";
    for (const item of value) { const error=inspect(item,depth+1); if(error) return error; }
    return null;
  }
  if (typeof value !== "object" || Object.getPrototypeOf(value) !== Object.prototype) return "event_value_not_plain_json";
  for (const [key,item] of Object.entries(value)) {
    if (SECRET_KEY.test(key)) return "secret_material_forbidden_in_audit_event";
    const error=inspect(item,depth+1); if(error) return error;
  }
  return null;
}

export function validateRuntimeEvent(event) {
  if (!event || typeof event !== "object" || Array.isArray(event)) return {valid:false,errors:["event_object_required"]};
  const errors=[];
  if (!EVENT_TYPES.has(event.type)) errors.push("event_type_unknown");
  if (typeof event.task_id !== "string" || !event.task_id.trim()) errors.push("event_task_id_required");
  const issue=inspect(event);
  if (issue) errors.push(issue);
  try { if (Buffer.byteLength(JSON.stringify(event),"utf8") > 65536) errors.push("event_size_exceeded"); }
  catch { errors.push("event_not_serializable"); }
  return {valid:errors.length===0,errors};
}

export function createValidatedAuditSink({ append }) {
  if (typeof append !== "function") throw new TypeError("audit_append_required");
  return Object.freeze({
    async append(event) {
      const validation=validateRuntimeEvent(event);
      if (!validation.valid) throw new TypeError("runtime_event_invalid:" + validation.errors.join(","));
      return append(structuredClone(event));
    }
  });
}
