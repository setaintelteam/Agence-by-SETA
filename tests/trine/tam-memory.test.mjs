import test from "node:test";
import assert from "node:assert/strict";
import { createTAMMemory } from "../../src/trine/tam-memory.mjs";

test("TAM memory is fixed-capacity, zero-initialized, and word-addressed", () => {
  const memory = createTAMMemory({ wordCount: 4 });
  assert.equal(memory.wordCount, 4);
  assert.equal(memory.wordWidth, 27);
  assert.deepEqual(memory.snapshot(), ["0", "0", "0", "0"]);
});

test("TAM memory stores canonical balanced-ternary words", () => {
  const memory = createTAMMemory({ wordCount: 2 });
  assert.equal(memory.write(1, 14n), "+---");
  assert.equal(memory.readInteger(1), 14n);
  assert.equal(memory.write(0, "-+0"), "-+0");
});

test("TAM memory rejects invalid addresses, malformed words, and overflow atomically", () => {
  const memory = createTAMMemory({ wordCount: 1 });
  assert.throws(() => memory.read(-1), error => error.code === "TAM_MEMORY_ADDRESS");
  assert.throws(() => memory.read(1), error => error.code === "TAM_MEMORY_ADDRESS");
  assert.throws(() => memory.write(0, "00+"));
  assert.throws(() => memory.write(0, 3n ** 27n));
  assert.equal(memory.read(0), "0");
});

test("TAM memory snapshots cannot mutate the memory bank", () => {
  const memory = createTAMMemory({ wordCount: 1 });
  const snapshot = memory.snapshot();
  assert.throws(() => { snapshot[0] = "+"; });
  assert.equal(memory.read(0), "0");
});
