function finite(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
}

export function analyzeSpectrum(samples, { sampleRateHz, maxSamples = 1024 } = {}) {
  if (!Number.isSafeInteger(maxSamples) || maxSamples < 2 || maxSamples > 1024) throw new RangeError("maxSamples must be between 2 and 1024");
  if (!Array.isArray(samples) && !ArrayBuffer.isView(samples)) throw new TypeError("samples must be an array or typed array");
  if (samples.length < 2 || samples.length > maxSamples) throw new RangeError(`sample count must be between 2 and ${maxSamples}`);
  finite(sampleRateHz, "sampleRateHz");
  if (sampleRateHz <= 0) throw new RangeError("sampleRateHz must be positive");
  const values = Array.from(samples, (sample, index) => {
    finite(sample, `samples[${index}]`);
    return sample;
  });
  const n = values.length;
  const bins = [];
  for (let k = 0; k <= Math.floor(n / 2); k += 1) {
    let real = 0;
    let imaginary = 0;
    for (let t = 0; t < n; t += 1) {
      const angle = (2 * Math.PI * k * t) / n;
      real += values[t] * Math.cos(angle);
      imaginary -= values[t] * Math.sin(angle);
    }
    const isEdgeBin = k === 0 || (n % 2 === 0 && k === n / 2);
    const magnitude = Math.hypot(real, imaginary) * (isEdgeBin ? 1 : 2) / n;
    bins.push(Object.freeze({
      bin: k,
      frequency_hz: (k * sampleRateHz) / n,
      magnitude,
      phase_radians: Math.atan2(imaginary, real)
    }));
  }
  const dominant = bins.reduce((best, bin) => bin.magnitude > best.magnitude ? bin : best, bins[0]);
  return Object.freeze({
    sample_count: n,
    sample_rate_hz: sampleRateHz,
    frequency_resolution_hz: sampleRateHz / n,
    nyquist_frequency_hz: sampleRateHz / 2,
    dominant_frequency_hz: dominant.frequency_hz,
    dominant_magnitude: dominant.magnitude,
    bins: Object.freeze(bins)
  });
}
