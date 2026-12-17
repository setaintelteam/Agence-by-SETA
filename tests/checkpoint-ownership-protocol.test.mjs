import test from "node:test";
import assert from "node:assert/strict";
import {
  createCheckpointOwnershipState,
  inspectCheckpointOwnership,
  acquireCheckpointOwnership,
  releaseCheckpointOwnership
} from "../src/books/checkpoint-ownership-model.mjs";

const ownerA = {
  schema_version: "1.0.0",
  owner_token: "11111111-1111-4111-8111-111111111111",
  process_id: 12345,
  hostname: "test-host-a",
  acquired_at: "2026-12-17T12:00:00Z",
  purpose: "checkpoint-write"
};
const ownerB = { ...ownerA, owner_token: "22222222-2222-4222-8222-222222222222", process_id: 12346 };

test("starts unowned and acquires one exclusive claim", () => {
  const initial = createCheckpointOwnershipState();
  assert.deepEqual(inspectCheckpointOwnership(initial), { status: "UNOWNED", generation: 0, owner: null });
  const acquired = acquireCheckpointOwnership(initial, ownerA);
  assert.equal(acquired.acquired, true);
  assert.equal(acquired.code, "CHECKPOINT_LOCK_ACQUIRED");
  assert.equal(acquired.state.generation, 1);
  assert.equal(acquired.state.owner.owner_token, ownerA.owner_token);
  assert.deepEqual(initial, { schema_version: "1.0.0", generation: 0, owner: null });
});

test("rejects a competing owner while preserving the first claim", () => {
  const first = acquireCheckpointOwnership(createCheckpointOwnershipState(), ownerA).state;
  const second = acquireCheckpointOwnership(first, ownerB);
  assert.equal(second.acquired, false);
  assert.equal(second.code, "CHECKPOINT_LOCK_HELD");
  assert.equal(second.state.owner.owner_token, ownerA.owner_token);
  assert.equal(second.state.generation, 1);
});

test("only the matching owner token can release a claim", () => {
  const held = acquireCheckpointOwnership(createCheckpointOwnershipState(), ownerA).state;
  const rejected = releaseCheckpointOwnership(held, ownerB.owner_token);
  assert.equal(rejected.released, false);
  assert.equal(rejected.code, "CHECKPOINT_LOCK_OWNER_MISMATCH");
  assert.equal(rejected.state.owner.owner_token, ownerA.owner_token);
  const released = releaseCheckpointOwnership(held, ownerA.owner_token);
  assert.equal(released.released, true);
  assert.equal(released.code, "CHECKPOINT_LOCK_RELEASED");
  assert.deepEqual(released.state, { schema_version: "1.0.0", generation: 1, owner: null });
});

test("repeated release is reported without changing generation", () => {
  const held = acquireCheckpointOwnership(createCheckpointOwnershipState(), ownerA).state;
  const released = releaseCheckpointOwnership(held, ownerA.owner_token);
  const repeated = releaseCheckpointOwnership(released.state, ownerA.owner_token);
  assert.equal(repeated.released, false);
  assert.equal(repeated.code, "CHECKPOINT_LOCK_NOT_HELD");
  assert.equal(repeated.state.generation, 1);
});

test("a held claim does not expire based on elapsed wall-clock time", () => {
  const held = acquireCheckpointOwnership(createCheckpointOwnershipState(), ownerA).state;
  const inspection = inspectCheckpointOwnership(held);
  assert.equal(inspection.status, "HELD");
  assert.equal(inspection.owner.acquired_at, ownerA.acquired_at);
  assert.equal("expires_at" in inspection.owner, false);
  assert.equal("ttl_ms" in inspection.owner, false);
});

test("rejects malformed owner records and malformed reference states", () => {
  assert.throws(() => acquireCheckpointOwnership(createCheckpointOwnershipState(), { ...ownerA, owner_token: "bad" }), (error) => error.code === "INVALID_CHECKPOINT_OWNER");
  assert.throws(() => acquireCheckpointOwnership(createCheckpointOwnershipState(), { ...ownerA, acquired_at: "not-a-date" }), (error) => error.code === "INVALID_CHECKPOINT_OWNER");
  assert.throws(() => acquireCheckpointOwnership(createCheckpointOwnershipState(), { ...ownerA, unexpected: true }), (error) => error.code === "INVALID_CHECKPOINT_OWNER");
  assert.throws(() => inspectCheckpointOwnership({ schema_version: "1.0.0", generation: -1, owner: null }), (error) => error.code === "INVALID_CHECKPOINT_OWNERSHIP_STATE");
});

test("reacquisition advances the generation after a valid release", () => {
  const held = acquireCheckpointOwnership(createCheckpointOwnershipState(), ownerA).state;
  const released = releaseCheckpointOwnership(held, ownerA.owner_token).state;
  const reacquired = acquireCheckpointOwnership(released, ownerB);
  assert.equal(reacquired.acquired, true);
  assert.equal(reacquired.state.generation, 2);
  assert.equal(reacquired.state.owner.owner_token, ownerB.owner_token);
});

test("inspection returns a defensive owner snapshot", () => {
  const held = acquireCheckpointOwnership(createCheckpointOwnershipState(), ownerA).state;
  const snapshot = inspectCheckpointOwnership(held);
  snapshot.owner.hostname = "mutated";
  assert.equal(held.owner.hostname, "test-host-a");
});
