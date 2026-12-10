import test from "node:test";
import assert from "node:assert/strict";
import { createTAMRegisterFile, TAM_REGISTER_WORD_BOUNDS } from "../../src/trine/register-file.mjs";
import { encodeBalancedTernary, TAM_MAX, TAM_MIN } from "../../src/trine/balanced-ternary.mjs";

test("register file requires an explicit positive register count", () => {
  assert.throws(() => createTAMRegisterFile(), /registerCount/);
  assert.throws(() => createTAMRegisterFile({ registerCount: 0 }), /registerCount/);
  assert.throws(() => createTAMRegisterFile({ registerCount: 1.5 }), /registerCount/);
});

test("registers initialize to zero and preserve independent values", () => {
  const file = createTAMRegisterFile({ registerCount: 4 });
  assert.equal(file.wordWidth, 27);
  assert.deepEqual(file.snapshot(), ["0", "0", "0", "0"]);
  file.write(0, "+-");
  file.write(2, -7n);
  assert.equal(file.read(0), "+-");
  assert.equal(file.readInteger(2), -7n);
  assert.equal(file.read(1), "0");
});

test("writes canonicalize values and accept signed 27-trit boundaries", () => {
  const file = createTAMRegisterFile({ registerCount: 2 });
  assert.equal(file.write(0, 0n), "0");
  assert.equal(file.write(0, TAM_MAX), encodeBalancedTernary(TAM_MAX));
  assert.equal(file.write(1, TAM_MIN), encodeBalancedTernary(TAM_MIN));
});

test("register writes reject malformed values and TAM overflow", () => {
  const file = createTAMRegisterFile({ registerCount: 2 });
  assert.throws(() => file.write(0, "0+"), /canonical/);
  assert.throws(() => file.write(0, "abc"), /digits/);
  assert.throws(() => file.write(0, TAM_MAX + 1n), error => error.code === "TAM_WORD_OVERFLOW");
  assert.throws(() => file.write(0, 1), /BigInt or canonical/);
});

test("register index bounds are checked for every operation", () => {
  const file = createTAMRegisterFile({ registerCount: 2 });
  for (const action of [
    () => file.read(-1), () => file.read(2), () => file.write(2, 1n),
    () => file.clear(-1), () => file.readInteger(2)
  ]) {
    assert.throws(action, error => error.code === "TAM_REGISTER_INDEX");
  }
});

test("clear resets one register and snapshots do not expose internal storage", () => {
  const file = createTAMRegisterFile({ registerCount: 2 });
  file.write(0, 9n);
  const before = file.snapshot();
  file.clear(0);
  assert.equal(file.read(0), "0");
  assert.equal(before[0], encodeBalancedTernary(9n));
  assert.ok(Object.isFrozen(before));
  assert.ok(Object.isFrozen(TAM_REGISTER_WORD_BOUNDS));
});
