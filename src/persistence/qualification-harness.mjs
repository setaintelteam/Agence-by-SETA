const REQUIRED_METHODS = ["write", "read", "appendEvent", "readEvents", "cleanup"];

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function assertAdapter(adapter) {
  if (!isRecord(adapter) || !isRecord(adapter.metadata) ||
      typeof adapter.metadata.backend_id !== "string" ||
      typeof adapter.metadata.backend_version !== "string" ||
      typeof adapter.openQualificationNamespace !== "function") {
    throw new TypeError("adapter must provide metadata and openQualificationNamespace(runId)");
  }
  if (!isRecord(adapter.capabilities)) {
    throw new TypeError("adapter.capabilities must be an object of explicitly declared capability booleans");
  }
}

function assertNamespace(namespace) {
  for (const method of REQUIRED_METHODS) {
    if (!namespace || typeof namespace[method] !== "function") {
      throw new TypeError(`qualification namespace is missing required method: ${method}`);
    }
  }
}

async function execute(checks, id, title, operation) {
  const startedAt = new Date().toISOString();
  try {
    const evidence = await operation();
    checks.push({ id, title, status: "passed", started_at: startedAt, completed_at: new Date().toISOString(), evidence });
  } catch (error) {
    checks.push({ id, title, status: "failed", started_at: startedAt, completed_at: new Date().toISOString(), error: String(error?.message ?? error) });
  }
}

function skipped(checks, id, title, capability) {
  checks.push({ id, title, status: "skipped", reason: `adapter does not declare capability: ${capability}` });
}

/**
 * Run backend-independent qualification checks against a caller-supplied adapter.
 * The adapter must isolate each run in a unique namespace. Passing these checks
 * is evidence only for the operations actually exercised; it does not establish
 * process/host/provider durability or production readiness.
 */
export async function runPersistenceQualification(adapter, options = {}) {
  assertAdapter(adapter);
  const runId = options.runId;
  if (typeof runId !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(runId)) {
    throw new TypeError("runId must be 3–80 safe identifier characters");
  }

  const namespace = await adapter.openQualificationNamespace(runId);
  assertNamespace(namespace);
  const checks = [];
  const prefix = `qualification/${runId}/`;

  try {
    await execute(checks, "SFQ-001", "Write/read round trip", async () => {
      const key = `${prefix}round-trip`;
      const value = { run_id: runId, ordinal: 1, payload: "integrity-check" };
      await namespace.write(key, value);
      const actual = await namespace.read(key);
      if (JSON.stringify(actual) !== JSON.stringify(value)) throw new Error("read value did not equal written value");
      return { key, expected: value, observed: actual };
    });

    await execute(checks, "SFQ-003", "Concurrent distinct writes", async () => {
      const count = 32;
      const entries = Array.from({ length: count }, (_, index) => ({
        key: `${prefix}concurrent-${index}`,
        value: { run_id: runId, ordinal: index }
      }));
      await Promise.all(entries.map(({ key, value }) => namespace.write(key, value)));
      const observed = await Promise.all(entries.map(({ key }) => namespace.read(key)));
      const mismatches = observed.filter((value, index) => JSON.stringify(value) !== JSON.stringify(entries[index].value)).length;
      if (mismatches !== 0) throw new Error(`${mismatches} of ${count} concurrent writes did not round-trip`);
      return { attempted: count, observed: observed.length, mismatches };
    });

    await execute(checks, "SFQ-005", "Sequential event ordering", async () => {
      const eventPrefix = `${prefix}ordered-event-`;
      const count = 16;
      for (let sequence = 1; sequence <= count; sequence += 1) {
        await namespace.appendEvent({ event_id: `${eventPrefix}${sequence}`, sequence, run_id: runId });
      }
      const observed = (await namespace.readEvents()).filter(event => event.run_id === runId && event.event_id?.startsWith(eventPrefix));
      const sequences = observed.map(event => event.sequence);
      if (sequences.length !== count || sequences.some((value, index) => value !== index + 1)) {
        throw new Error(`event sequence mismatch: observed ${JSON.stringify(sequences)}`);
      }
      return { expected_count: count, observed_count: observed.length, sequences };
    });

    await execute(checks, "SFQ-008", "Idempotent event replay", async () => {
      const event = { event_id: `${prefix}idempotency-event`, sequence: 1, run_id: runId, payload: "single-effect" };
      const first = await namespace.appendEvent(event);
      const second = await namespace.appendEvent(event);
      const observed = (await namespace.readEvents()).filter(item => item.event_id === event.event_id);
      if (observed.length !== 1) throw new Error(`expected one event after replay; observed ${observed.length}`);
      if (!isRecord(first) || !isRecord(second) || first.disposition !== "accepted" || second.disposition !== "duplicate") {
        throw new Error("appendEvent must report accepted for first write and duplicate for replay");
      }
      return { first_disposition: first.disposition, replay_disposition: second.disposition, persisted_event_count: observed.length };
    });

    const optional = [
      ["SFQ-002", "Process restart", "restart"],
      ["SFQ-004", "Atomic transaction", "transactions"],
      ["SFQ-006", "Backup/restore", "backup_restore"],
      ["SFQ-007", "Interrupted write recovery", "fault_injection"],
      ["SFQ-009", "Access control", "access_control"],
      ["SFQ-010", "Retention/deletion", "retention"],
      ["SFQ-011", "Export/import", "export_import"],
      ["SFQ-012", "Capacity/limits", "capacity"]
    ];
    for (const [id, title, capability] of optional) {
      if (adapter.capabilities[capability] === true) {
        skipped(checks, id, title, `${capability} (adapter-specific qualification plugin not yet registered)`);
      } else {
        skipped(checks, id, title, capability);
      }
    }
  } finally {
    await namespace.cleanup(prefix);
  }

  const passed = checks.filter(check => check.status === "passed").length;
  const failed = checks.filter(check => check.status === "failed").length;
  const skippedCount = checks.filter(check => check.status === "skipped").length;
  return {
    report_version: "1.0.0",
    run_id: runId,
    backend: adapter.metadata,
    status: failed > 0 ? "failed" : "incomplete",
    summary: { total: checks.length, passed, failed, skipped: skippedCount },
    checks,
    limitations: [
      "No durability claim follows from this harness alone.",
      "Process restart, host failure, network partition, backup/restore, access control, retention, export/import, and capacity remain unqualified unless a dedicated adapter plugin supplies evidence.",
      "A passing in-memory or simulation adapter run is harness verification, not durable-backend qualification."
    ]
  };
}
