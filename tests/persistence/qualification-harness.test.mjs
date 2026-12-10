import test from "node:test";
import assert from "node:assert/strict";
import { runPersistenceQualification } from "../../src/persistence/qualification-harness.mjs";

function createFakeAdapter({ duplicateAware = true, corruptReads = false } = {}) {
  const store = new Map();
  const events = [];
  return {
    metadata: { backend_id: "test-double.memory", backend_version: "1.0.0", durability_claim: "none" },
    capabilities: {},
    async openQualificationNamespace(runId) {
      return {
        async write(key, value) { store.set(key, structuredClone(value)); },
        async read(key) {
          const value = store.get(key);
          if (corruptReads && key.endsWith("round-trip")) return { corrupted: true };
          return value === undefined ? null : structuredClone(value);
        },
        async appendEvent(event) {
          const exists = events.some(item => item.event_id === event.event_id);
          if (exists && duplicateAware) return { disposition: "duplicate" };
          events.push(structuredClone(event));
          return { disposition: exists ? "accepted" : "accepted" };
        },
        async readEvents() { return structuredClone(events); },
        async cleanup(prefix) {
          for (const key of store.keys()) if (key.startsWith(prefix)) store.delete(key);
          for (let index = events.length - 1; index >= 0; index -= 1) {
            if (events[index].run_id === runId) events.splice(index, 1);
          }
        }
      };
    }
  };
}

test("returns explicit incomplete status for a memory-only test double", async () => {
  const report = await runPersistenceQualification(createFakeAdapter(), { runId: "sf001-test-001" });
  assert.equal(report.status, "incomplete");
  assert.equal(report.summary.passed, 4);
  assert.equal(report.summary.failed, 0);
  assert.equal(report.summary.skipped, 8);
  assert.equal(report.backend.durability_claim, "none");
});

test("records round-trip corruption as a failed check", async () => {
  const report = await runPersistenceQualification(createFakeAdapter({ corruptReads: true }), { runId: "sf001-test-002" });
  assert.equal(report.status, "failed");
  assert.equal(report.checks.find(check => check.id === "SFQ-001").status, "failed");
});

test("rejects an unsafe run identifier before opening a namespace", async () => {
  await assert.rejects(
    runPersistenceQualification(createFakeAdapter(), { runId: "../production" }),
    /runId must be/
  );
});

test("rejects adapters missing declared metadata or namespace methods", async () => {
  await assert.rejects(
    runPersistenceQualification({ metadata: {}, capabilities: {}, openQualificationNamespace() {} }, { runId: "sf001-test-004" }),
    /adapter must provide metadata/
  );
});

test("fails idempotency check when duplicate event replay is stored twice", async () => {
  const report = await runPersistenceQualification(createFakeAdapter({ duplicateAware: false }), { runId: "sf001-test-005" });
  const check = report.checks.find(item => item.id === "SFQ-008");
  assert.equal(check.status, "failed");
  assert.equal(report.status, "failed");
});
