/**
 * LSE-001 electromagnetic assist reference model.
 * Pure deterministic simulation; not a hardware controller or vehicle retrofit design.
 */

function finiteNumber(name, value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number`);
  }
  return value;
}

function requirePositive(name, value) {
  finiteNumber(name, value);
  if (value <= 0) throw new RangeError(`${name} must be greater than zero`);
  return value;
}

function requireNonNegative(name, value) {
  finiteNumber(name, value);
  if (value < 0) throw new RangeError(`${name} must be non-negative`);
  return value;
}

/**
 * Calculate one constant-load timestep.
 *
 * Required inputs:
 * busVoltageV, requestedTorqueNm, motorSpeedRadPerSec, efficiency,
 * currentLimitA, torqueLimitNm, batteryCapacityWh, stateOfCharge,
 * auxiliaryPowerW, durationSeconds, ambientTempC, motorTempC,
 * thermalResistanceKPerW, thermalCapacitanceJPerK.
 *
 * Zero-speed/stall operation is intentionally unsupported in v1.
 */
export function simulateElectromagneticAssist(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("input must be an object");
  }

  const busVoltageV = requirePositive("busVoltageV", input.busVoltageV);
  const requestedTorqueNm = requireNonNegative("requestedTorqueNm", input.requestedTorqueNm);
  const motorSpeedRadPerSec = requirePositive("motorSpeedRadPerSec", input.motorSpeedRadPerSec);
  const efficiency = finiteNumber("efficiency", input.efficiency);
  if (efficiency <= 0 || efficiency > 1) {
    throw new RangeError("efficiency must be in (0, 1]");
  }
  const currentLimitA = requirePositive("currentLimitA", input.currentLimitA);
  const torqueLimitNm = requirePositive("torqueLimitNm", input.torqueLimitNm);
  const batteryCapacityWh = requirePositive("batteryCapacityWh", input.batteryCapacityWh);
  const stateOfCharge = finiteNumber("stateOfCharge", input.stateOfCharge);
  if (stateOfCharge < 0 || stateOfCharge > 1) {
    throw new RangeError("stateOfCharge must be in [0, 1]");
  }
  const auxiliaryPowerW = requireNonNegative("auxiliaryPowerW", input.auxiliaryPowerW);
  const durationSeconds = requirePositive("durationSeconds", input.durationSeconds);
  const ambientTempC = finiteNumber("ambientTempC", input.ambientTempC);
  const motorTempC = finiteNumber("motorTempC", input.motorTempC);
  const thermalResistanceKPerW = requirePositive("thermalResistanceKPerW", input.thermalResistanceKPerW);
  const thermalCapacitanceJPerK = requirePositive("thermalCapacitanceJPerK", input.thermalCapacitanceJPerK);

  const requestedTorqueLimitedNm = Math.min(requestedTorqueNm, torqueLimitNm);
  const requestedMechanicalPowerW = requestedTorqueLimitedNm * motorSpeedRadPerSec;
  const requestedElectricalPowerW = requestedMechanicalPowerW / efficiency;
  const requestedMotorCurrentA = requestedElectricalPowerW / busVoltageV;

  // Available battery energy is converted to a timestep-average power budget.
  const availableBatteryPowerW =
    (stateOfCharge * batteryCapacityWh * 3600) / durationSeconds;
  const availableMotorPowerW = Math.max(0, availableBatteryPowerW - auxiliaryPowerW);
  const energyLimitedCurrentA = availableMotorPowerW / busVoltageV;
  const motorCurrentA = Math.min(
    requestedMotorCurrentA,
    currentLimitA,
    energyLimitedCurrentA
  );

  const motorElectricalPowerW = busVoltageV * motorCurrentA;
  const motorMechanicalPowerW = Math.min(
    requestedMechanicalPowerW,
    motorElectricalPowerW * efficiency
  );
  const actualTorqueNm = motorMechanicalPowerW / motorSpeedRadPerSec;
  const motorLossPowerW = Math.max(0, motorElectricalPowerW - motorMechanicalPowerW);
  const batteryPowerW = motorElectricalPowerW + auxiliaryPowerW;
  const energyConsumedWh = (batteryPowerW * durationSeconds) / 3600;
  const remainingEnergyWh = Math.max(0, stateOfCharge * batteryCapacityWh - energyConsumedWh);
  const nextStateOfCharge = remainingEnergyWh / batteryCapacityWh;

  // Exact solution of a first-order lumped thermal model for constant inputs.
  const thermalTimeConstantS = thermalResistanceKPerW * thermalCapacitanceJPerK;
  const decay = Math.exp(-durationSeconds / thermalTimeConstantS);
  const nextMotorTempC =
    ambientTempC +
    (motorTempC - ambientTempC) * decay +
    motorLossPowerW * thermalResistanceKPerW * (1 - decay);

  return Object.freeze({
    model: "LSE-001-EM-ASSIST-REF-1",
    evidenceClass: "SIMULATED",
    units: "SI_WITH_ENERGY_WH",
    requestedTorqueNm,
    torqueLimitNm,
    actualTorqueNm,
    motorSpeedRadPerSec,
    requestedMechanicalPowerW,
    motorMechanicalPowerW,
    requestedMotorCurrentA,
    motorCurrentA,
    currentLimitA,
    motorElectricalPowerW,
    auxiliaryPowerW,
    batteryPowerW,
    motorLossPowerW,
    energyConsumedWh,
    remainingEnergyWh,
    stateOfCharge,
    nextStateOfCharge,
    ambientTempC,
    motorTempC,
    nextMotorTempC,
    durationSeconds,
    limits: Object.freeze({
      torqueLimited: requestedTorqueNm > torqueLimitNm,
      currentLimited: requestedMotorCurrentA > currentLimitA,
      energyLimited: energyLimitedCurrentA < Math.min(requestedMotorCurrentA, currentLimitA)
    })
  });
}
