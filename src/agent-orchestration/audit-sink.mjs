export function createInMemoryAuditSink() {
  const events = [];
  return Object.freeze({
    async append(event) {
      if (!event || typeof event.type !== "string" || typeof event.task_id !== "string") {
        throw new TypeError("audit_event_invalid");
      }
      const record = Object.freeze(structuredClone({
        ...event,
        sequence: events.length + 1,
        recorded_at: new Date().toISOString()
      }));
      events.push(record);
      return record;
    },
    snapshot() {
      return structuredClone(events);
    }
  });
}
