const TAU = 2 * Math.PI;

function finiteNumber(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number`);
  }
}

export function normalizePhase(phaseRadians) {
  finiteNumber(phaseRadians, "phaseRadians");
  return ((phaseRadians + Math.PI) % TAU + TAU) % TAU - Math.PI;
}

export function phaseDifference(phaseA, phaseB) {
  finiteNumber(phaseA, "phaseA");
  finiteNumber(phaseB, "phaseB");
  return normalizePhase(phaseA - phaseB);
}

export function phaseAlignment(phaseA, phaseB) {
  return Math.cos(phaseDifference(phaseA, phaseB));
}

export function weightedResonanceInteraction(amplitudeA, phaseA, amplitudeB, phaseB) {
  finiteNumber(amplitudeA, "amplitudeA");
  finiteNumber(amplitudeB, "amplitudeB");
  finiteNumber(phaseA, "phaseA");
  finiteNumber(phaseB, "phaseB");
  if (amplitudeA < 0 || amplitudeB < 0) {
    throw new RangeError("amplitudes must be non-negative");
  }
  if (amplitudeA === 0 || amplitudeB === 0) return 0;
  return amplitudeA * amplitudeB * phaseAlignment(phaseA, phaseB);
}

export function resonancePair(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("resonancePair input must be an object");
  }
  const { amplitudeA, phaseA, amplitudeB, phaseB } = input;
  return Object.freeze({
    phase_difference_radians: phaseDifference(phaseA, phaseB),
    phase_alignment: phaseAlignment(phaseA, phaseB),
    weighted_interaction: weightedResonanceInteraction(amplitudeA, phaseA, amplitudeB, phaseB),
    units: "amplitude_a*amplitude_b",
    algorithm: "SRA-001-phase-pair-v0.1.0"
  });
}
