import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compareResonance, compareSemanticUnits, SparseVirtualParameterBank, validateSemanticPacket } from "../src/ralm/semantic-runtime.mjs";

const fixture = JSON.parse(readFileSync(new URL("../examples/ralm/semantic-packet-synthetic-1.0.0.json", import.meta.url), "utf8"));

test("synthetic semantic packet validates", () => {
  assert.equal(validateSemanticPacket(fixture), true);
});

test("semantic packet rejects unknown fields, duplicate IDs and dangling relations", () => {
  assert.throws(() => validateSemanticPacket({ ...fixture, injected: true }), /unsupported fields/);
  const duplicate = structuredClone(fixture);
  duplicate.units[1].unit_id = duplicate.units[0].unit_id;
  assert.throws(() => validateSemanticPacket(duplicate), /unique/);
  const dangling = structuredClone(fixture);
  dangling.relations[0].to = "unit:missing";
  assert.throws(() => validateSemanticPacket(dangling), /missing unit/);
});

test("semantic packet enforces declared feature dimension and bounded values", () => {
  const mismatch = structuredClone(fixture);
  mismatch.units[0].features.pop();
  assert.throws(() => validateSemanticPacket(mismatch), /dimension mismatch/);
  const oversized = structuredClone(fixture);
  oversized.units[0].features[0] = 1_000_001;
  assert.throws(() => validateSemanticPacket(oversized), /outside permitted/);
});

test("packet-scoped comparison resolves only units inside a validated packet", () => {\n  const result = compareSemanticUnits(fixture, "unit:alpha", "unit:beta");\n  assert.ok(result.score > 0.9);\n  assert.throws(() => compareSemanticUnits(fixture, "unit:alpha", "unit:missing"), /must exist/);\n});\n\ntest("virtual bank supports one trillion addressable positions without dense allocation", () => {
  const bank = new SparseVirtualParameterBank({ capacity: 1_000_000_000_000n, maxActiveEntries: 3 });
  assert.equal(bank.capacity, "1000000000000");
  assert.equal(bank.activeCount, 0);
  assert.equal(bank.read(999_999_999_999n), 0n);
  bank.write(999_999_999_999n, "12345678901234567890");
  bank.write(0n, -7n);
  assert.equal(bank.read("999999999999"), 12345678901234567890n);
  assert.equal(bank.read(0n), -7n);
  assert.equal(bank.activeCount, 2);
  assert.deepEqual(bank.addresses(), ["0", "999999999999"]);
});

test("virtual bank enforces capacity, active-entry and integer-width limits", () => {
  const bank = new SparseVirtualParameterBank({ capacity: 10n, maxActiveEntries: 1, maxValueBits: 8 });
  assert.throws(() => bank.write(10n, 1n), /outside virtual capacity/);
  assert.throws(() => bank.write(0n, 256n), /bit width/);
  bank.write(0n, 1n);
  assert.throws(() => bank.write(1n, 2n), (error) => error.code === "ACTIVE_ENTRY_LIMIT");
  bank.delete(0n);
  assert.equal(bank.activeCount, 0);
});

test("resonance score is bounded and exposes component scores", () => {
  const result = compareResonance(fixture.units[0], fixture.units[1]);
  assert.ok(result.score >= 0 && result.score <= 1);
  assert.ok(result.components.feature_similarity > 0.99);
  assert.ok(result.components.phase_alignment > 0.98);
  assert.equal(result.method, "cpu-reference-resonance-v1");
});

test("opposing phase reduces phase alignment and frequency mismatch reduces affinity", () => {
  const left = { features: [1, 0], phase_radians: 0, frequency_hz: 100 };
  const right = { features: [1, 0], phase_radians: Math.PI, frequency_hz: 1000 };
  const result = compareResonance(left, right);
  assert.equal(result.components.phase_alignment, 0);
  assert.ok(result.components.frequency_affinity < 0.2);
});

test("orthogonal and opposite feature vectors are distinguished", () => {
  const base = { phase_radians: 0, frequency_hz: 10 };
  const orthogonal = compareResonance({ ...base, features: [1, 0] }, { ...base, features: [0, 1] });
  const opposite = compareResonance({ ...base, features: [1, 0] }, { ...base, features: [-1, 0] });
  assert.equal(orthogonal.components.cosine_similarity, 0);
  assert.equal(opposite.components.cosine_similarity, -1);
});

test("resonance rejects zero vectors, dimension mismatch and invalid weights", () => {
  const base = { phase_radians: 0, frequency_hz: 10 };
  assert.throws(() => compareResonance({ ...base, features: [0, 0] }, { ...base, features: [1, 0] }), /zero-norm/);
  assert.throws(() => compareResonance({ ...base, features: [1] }, { ...base, features: [1, 0] }), /dimensions/);
  assert.throws(() => compareResonance({ ...base, features: [1] }, { ...base, features: [1] }, { feature: 0, phase: 0, frequency: 0 }), /positive/);
});
