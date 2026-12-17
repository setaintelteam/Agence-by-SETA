import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizePhase,
  phaseDifference,
  phaseAlignment,
  weightedResonanceInteraction,
  resonancePair
} from "../src/ralm/sra-reference.mjs";

const close = (actual, expected, tolerance = 1e-12) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} to be within ${tolerance} of ${expected}`);
};

test("normalizes phase into [-pi, pi)", () => {
  close(normalizePhase(0), 0);
  close(normalizePhase(2 * Math.PI), 0);
  close(normalizePhase(3 * Math.PI), -Math.PI);
});

test("equal phases align positively", () => {
  close(phaseAlignment(0.7, 0.7), 1);
});

test("opposite phases align negatively", () => {
  close(phaseAlignment(Math.PI, 0), -1);
});

test("quadrature phases have zero alignment", () => {
  close(phaseAlignment(Math.PI / 2, 0), 0);
});

test("phase difference is circular across wrap boundary", () => {
  close(Math.abs(phaseDifference(Math.PI - 0.01, -Math.PI + 0.01)), 0.02);
});

test("zero amplitude yields zero weighted interaction", () => {
  assert.equal(weightedResonanceInteraction(0, 1.2, 8, 0.4), 0);
});

test("weighted interaction scales by both amplitudes", () => {
  close(weightedResonanceInteraction(2, 0, 3, 0), 6);
});

test("rejects negative amplitudes", () => {
  assert.throws(() => weightedResonanceInteraction(-1, 0, 1, 0), RangeError);
});

test("rejects non-finite phase and amplitude values", () => {
  assert.throws(() => phaseAlignment(Number.NaN, 0), TypeError);
  assert.throws(() => weightedResonanceInteraction(1, 0, Infinity, 0), TypeError);
});

test("returns versioned, explicit resonance feature result", () => {
  const result = resonancePair({ amplitudeA: 2, phaseA: 0, amplitudeB: 3, phaseB: 0 });
  assert.equal(result.weighted_interaction, 6);
  assert.equal(result.algorithm, "SRA-001-phase-pair-v0.1.0");
  assert.equal(Object.isFrozen(result), true);
});
