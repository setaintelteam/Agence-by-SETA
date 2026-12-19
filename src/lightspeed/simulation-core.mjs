/**
 * SETA LIGHTSPEED deterministic, unit-explicit research calculators.
 * Pure functions only. Outputs are estimates, not vehicle safety limits.
 */

function finiteNonNegative(name, value, { allowZero = true } = {}) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || (!allowZero && value === 0)) {
    throw new RangeError(`${name} must be a finite ${allowZero ? "non-negative" : "positive"} number`);
  }
}

export function kineticEnergyJ(massKg, speedMps) {
  finiteNonNegative("massKg", massKg, { allowZero: false });
  finiteNonNegative("speedMps", speedMps);
  return 0.5 * massKg * speedMps ** 2;
}

export function aerodynamicDragN({ airDensityKgM3, dragCoefficient, frontalAreaM2, speedMps }) {
  finiteNonNegative("airDensityKgM3", airDensityKgM3, { allowZero: false });
  finiteNonNegative("dragCoefficient", dragCoefficient);
  finiteNonNegative("frontalAreaM2", frontalAreaM2, { allowZero: false });
  finiteNonNegative("speedMps", speedMps);
  return 0.5 * airDensityKgM3 * dragCoefficient * frontalAreaM2 * speedMps ** 2;
}

/**
 * Static displaced-water mass minus total loaded mass.
 * A positive result is NOT proof of safe flotation or stability.
 */
export function staticBuoyancyMarginKg({ waterDensityKgM3, displacedVolumeM3, totalMassKg }) {
  finiteNonNegative("waterDensityKgM3", waterDensityKgM3, { allowZero: false });
  finiteNonNegative("displacedVolumeM3", displacedVolumeM3);
  finiteNonNegative("totalMassKg", totalMassKg, { allowZero: false });
  return waterDensityKgM3 * displacedVolumeM3 - totalMassKg;
}

/**
 * Ideal, well-mixed cabin CO2 estimate with constant outdoor concentration,
 * ventilation flow, and occupant/source generation.
 *
 * generationLitresPerHour is CO2-equivalent source flow at the model's
 * assumed reference conditions. This simplified model excludes adsorption,
 * leakage variation, stratification, sensor error, and transient occupancy.
 */
export function estimateCabinCo2Ppm({
  initialPpm,
  outdoorPpm,
  cabinVolumeM3,
  ventilationFlowM3PerHour,
  generationLitresPerHour,
  elapsedHours
}) {
  finiteNonNegative("initialPpm", initialPpm);
  finiteNonNegative("outdoorPpm", outdoorPpm);
  finiteNonNegative("cabinVolumeM3", cabinVolumeM3, { allowZero: false });
  finiteNonNegative("ventilationFlowM3PerHour", ventilationFlowM3PerHour, { allowZero: false });
  finiteNonNegative("generationLitresPerHour", generationLitresPerHour);
  finiteNonNegative("elapsedHours", elapsedHours);

  const airChangesPerHour = ventilationFlowM3PerHour / cabinVolumeM3;
  const decay = Math.exp(-airChangesPerHour * elapsedHours);
  const sourceRisePpm = (generationLitresPerHour / 1000 / ventilationFlowM3PerHour) * 1_000_000;
  return outdoorPpm + (initialPpm - outdoorPpm) * decay + sourceRisePpm * (1 - decay);
}
