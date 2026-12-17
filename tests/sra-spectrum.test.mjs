import test from "node:test";
import assert from "node:assert/strict";
import { analyzeSpectrum } from "../src/ralm/sra-spectrum.mjs";

test("detects a bin-centred cosine frequency and amplitude", () => {
  const n = 64;
  const sampleRateHz = 640;
  const frequencyHz = 50;
  const amplitude = 1.75;
  const phase = 0.4;
  const samples = Array.from({ length: n }, (_, i) => amplitude * Math.cos(2 * Math.PI * frequencyHz * i / sampleRateHz + phase));
  const result = analyzeSpectrum(samples, { sampleRateHz });
  assert.equal(result.dominant_frequency_hz, frequencyHz);
  assert.ok(Math.abs(result.dominant_magnitude - amplitude) < 1e-10);
  assert.ok(Math.abs(result.bins[5].phase_radians - phase) < 1e-10);
});

test("reports DC and Nyquist bins with one-sided normalization", () => {
  const dc = analyzeSpectrum([3, 3, 3, 3], { sampleRateHz: 4 });
  assert.equal(dc.bins[0].magnitude, 3);
  const nyquist = analyzeSpectrum([1, -1, 1, -1], { sampleRateHz: 4 });
  assert.equal(nyquist.bins[2].magnitude, 1);
});

test("reports sampling and frequency resolution metadata", () => {
  const result = analyzeSpectrum([0, 1, 0, -1], { sampleRateHz: 8 });
  assert.equal(result.frequency_resolution_hz, 2);
  assert.equal(result.nyquist_frequency_hz, 4);
});

test("rejects invalid, non-finite and oversized signals", () => {
  assert.throws(() => analyzeSpectrum([1], { sampleRateHz: 10 }), /sample count/);
  assert.throws(() => analyzeSpectrum([1, 2], { sampleRateHz: 0 }), /positive/);
  assert.throws(() => analyzeSpectrum([1, Number.NaN], { sampleRateHz: 10 }), /finite/);
  assert.throws(() => analyzeSpectrum(new Array(1025).fill(0), { sampleRateHz: 10 }), /sample count/);
});
