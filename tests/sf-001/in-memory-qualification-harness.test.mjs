import test from "node:test";
import assert from "node:assert/strict";
import { createInMemoryQualificationHarness } from "../../src/sf-001/in-memory-qualification-harness.mjs";

test("identifies itself as an in-memory reference only", () => {
  assert.equal(createInMemoryQualificationHarness().backend, "in-memory-reference-only");
});

test("round-trips values with integrity-preserving copies", async () => {
  const harness = createInMemoryQualificationHarness();
  const value = { amount: 42, nested: ["a", "b"] };
  await harness.append("REQ-1", value);
  value.amount = 99;
  assert.deepEqual((await harness.read("REQ-1")).value, { amount: 42, nested: ["a", "b"] });
});

test("makes same-key same-value append idempotent", async () => {
  const harness = createInMemoryQualificationHarness();
  assert.equal((await harness.append("REQ-1", { v: 1 })).status, "appended");
  assert.equal((await harness.append("REQ-1", { v: 1 })).status, "duplicate");
  assert.equal(await harness.count(), 1);
});

test("detects same-key different-value conflict", async () => {
  const harness = createInMemoryQualificationHarness();
  await harness.append("REQ-1", { v: 1 });
  assert.equal((await harness.append("REQ-1", { v: 2 })).status, "conflict");
});

test("assigns monotonically increasing sequence numbers", async () => {
  const harness = createInMemoryQualificationHarness();
  assert.equal((await harness.append("REQ-1", { v: 1 })).sequence, 1);
  assert.equal((await harness.append("REQ-2", { v: 2 })).sequence, 2);
});

test("restores a validated snapshot into another in-memory instance", async () => {
  const first = createInMemoryQualificationHarness();
  await first.append("REQ-1", { v: 1 });
  await first.append("REQ-2", { v: 2 });
  const second = createInMemoryQualificationHarness();
  assert.deepEqual(await second.restore(await first.snapshot()), {
    restored_records: 2,
    backend: "in-memory-reference-only"
  });
  assert.deepEqual(await second.read("REQ-2"), await first.read("REQ-2"));
});

test("rejects corrupted snapshots", async () => {
  const harness = createInMemoryQualificationHarness();
  await assert.rejects(() => harness.restore([{ request_id: "REQ-1", sequence: 1, digest: "bad", value: { v: 1 } }]), /integrity/);
});

test("rejects non-JSON values", async () => {
  const harness = createInMemoryQualificationHarness();
  await assert.rejects(() => harness.append("REQ-1", { bad: undefined }), /JSON values/);
});
