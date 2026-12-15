const TAU = 2 * Math.PI;
const TWO_PI = TAU;

function assertFiniteNumber(value, label) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${label} must be a finite number`);
  }
}

/** Wrap an angle into [-π, π). */
export function wrapPhase(radians) {
  assertFiniteNumber(radians, "phase");
  const wrapped = ((radians + Math.PI) % TWO_PI + TWO_PI) % TWO_PI - Math.PI;
  return Object.is(wrapped, -0) ? 0 : wrapped;
}

/** Signed shortest angular difference: angleA - angleB, wrapped to [-π, π). */
export function phaseDifference(angleA, angleB) {
  assertFiniteNumber(angleA, "angleA");
  assertFiniteNumber(angleB, "angleB");
  return wrapPhase(angleA - angleB);
}

/**
 * Compute the unnormalised forward DFT of a finite real-valued sequence.
 * Convention: X[k] = Σ x[n] exp(-j 2πkn/N).
 * This O(N²) implementation is a small, transparent reference—not an FFT.
 */
export function dftReal(samples) {
  if (!Array.isArray(samples) || samples.length === 0) {
    throw new TypeError("samples must be a non-empty array");
  }
  samples.forEach((sample, index) => assertFiniteNumber(sample, `samples[${index}]`));
  const nSamples = samples.length;
  const output = [];

  for (let bin = 0; bin < nSamples; bin += 1) {
    let real = 0;
    let imaginary = 0;
    for (let sampleIndex = 0; sampleIndex < nSamples; sampleIndex += 1) {
      const angle = (TAU * bin * sampleIndex) / nSamples;
      real += samples[sampleIndex] * Math.cos(angle);
      imaginary -= samples[sampleIndex] * Math.sin(angle);
    }
    const magnitude = Math.hypot(real, imaginary);
    output.push({
      bin,
      real,
      imaginary,
      magnitude,
      phase: magnitude === 0 ? 0 : wrapPhase(Math.atan2(imaginary, real)),
    });
  }
  return output;
}

/**
 * Return the strongest non-DC bin in the non-negative frequency half-spectrum.
 * Ties keep the lowest bin. Returns null for a signal with no non-DC energy.
 */
export function dominantFrequency(samples, samplingRateHz) {
  assertFiniteNumber(samplingRateHz, "samplingRateHz");
  if (samplingRateHz <= 0) throw new RangeError("samplingRateHz must be positive");
  const spectrum = dftReal(samples);
  const lastPositiveBin = Math.floor(samples.length / 2);
  let best = null;

  for (let bin = 1; bin <= lastPositiveBin; bin += 1) {
    const candidate = spectrum[bin];
    if (best === null || candidate.magnitude > best.magnitude) {
      best = {
        bin,
        frequencyHz: (bin * samplingRateHz) / samples.length,
        magnitude: candidate.magnitude,
        phase: candidate.phase,
      };
    }
  }

  const signalScale = samples.reduce((maximum, sample) => Math.max(maximum, Math.abs(sample)), 0);
  const numericalZeroThreshold = Number.EPSILON * samples.length * signalScale * 8;
  if (best === null || best.magnitude <= numericalZeroThreshold) return null;
  return best;
}
