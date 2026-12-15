import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dftReal, dominantFrequency, phaseDifference, wrapPhase } from "../../src/resonance/reference.mjs";

const vectors = JSON.parse(readFileSync(new URL("../../examples/resonance/synthetic-signal-vectors-0.1.0.json", import.meta.url), "utf8"));

const closeTo = (actual, expected, tolerance = 1e-10) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} ≈ ${expected}`);
};

test("wraps phase into the half-open interval [-pi, pi)", () => {
  closeTo(wrapPhase(0), 0);
  closeTo(wrapPhase(Math.PI), -Math.PI);
  closeTo(wrapPhase(-Math.PI), -Math.PI);
  closeTo(wrapPhase(3 * Math.PI), -Math.PI);
  closeTo(wrapPhase(2 * Math.PI + 0.25), 0.25);
  assert.throws(() => wrapPhase(Number.NaN), /finite number/);
});

test("computes shortest signed phase difference across the wrap boundary", () => {
  closeTo(phaseDifference(-Math.PI + 0.1, Math.PI - 0.1), 0.2);
  closeTo(phaseDifference(0.5, 0.25), 0.25);
});

test("DFT identifies DC-only constant input", () => {
  const spectrum = dftReal([2, 2, 2, 2]);
  closeTo(spectrum[0].real, 8);
  closeTo(spectrum[0].imaginary, 0);
  for (const bin of spectrum.slice(1)) closeTo(bin.magnitude, 0);
});

test("DFT follows the declared negative-exponent convention", () => {
  const spectrum = dftReal([0, 1, 0, -1]);
  closeTo(spectrum[1].real, 0);
  closeTo(spectrum[1].imaginary, -2);
  closeTo(spectrum[1].magnitude, 2);
  closeTo(spectrum[1].phase, -Math.PI / 2);
});

test("dominant frequency returns the expected bin and physical frequency", () => {
  const n = 8;
  const samples = Array.from({ length: n }, (_, i) => Math.sin((2 * Math.PI * 2 * i) / n));
  const peak = dominantFrequency(samples, 800);
  assert.equal(peak.bin, 2);
  closeTo(peak.frequencyHz, 200);
  closeTo(peak.magnitude, 4);
});

test("dominant frequency excludes DC and returns null for constant or one-sample input", () => {
  assert.equal(dominantFrequency([4, 4, 4, 4], 100), null);
  assert.equal(dominantFrequency([1], 100), null);
});

test("rejects malformed samples and invalid sample rates", () => {
  assert.throws(() => dftReal([]), /non-empty array/);
  assert.throws(() => dftReal([1, Infinity]), /finite number/);
  assert.throws(() => dominantFrequency([1, 0], 0), /positive/);
  assert.throws(() => dominantFrequency([1, 0], Number.NaN), /finite number/);
});

test("synthetic signal vectors agree with the reference transform", () => {
  for (const signal of vectors.signals) {
    const spectrum = dftReal(signal.samples);
    if (signal.expected_dc_real !== undefined) closeTo(spectrum[0].real, signal.expected_dc_real);
    if (signal.expected_non_dc_magnitudes) {
      signal.expected_non_dc_magnitudes.forEach((expected, index) => closeTo(spectrum[index + 1].magnitude, expected));
    }
    if (signal.expected_peak_bin !== undefined) {
      const peak = dominantFrequency(signal.samples, signal.sampling_rate_hz);
      assert.equal(peak.bin, signal.expected_peak_bin, signal.id);
      closeTo(peak.frequencyHz, signal.expected_peak_frequency_hz);
      closeTo(peak.magnitude, signal.expected_peak_magnitude);
      if (signal.expected_peak_phase_radians !== undefined) closeTo(peak.phase, signal.expected_peak_phase_radians);
    }
  }
});

test("uses a scale-aware zero threshold without erasing low-amplitude periodic signals", () => {
  assert.equal(dominantFrequency([4, 4, 4, 4], 100), null);
  const amplitude = 1e-12;
  const samples = Array.from({ length: 8 }, (_, i) => amplitude * Math.sin((2 * Math.PI * i) / 8));
  const peak = dominantFrequency(samples, 800);
  assert.equal(peak.bin, 1);
  closeTo(peak.frequencyHz, 100);
  closeTo(peak.magnitude, 4e-12, 1e-24);
});
