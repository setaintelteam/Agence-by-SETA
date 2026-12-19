import test from "node:test";
import assert from "node:assert/strict";
import {
  aerodynamicDragN,
  estimateCabinCo2Ppm,
  kineticEnergyJ,
  staticBuoyancyMarginKg
} from "../../src/lightspeed/simulation-core.mjs";

test("kinetic energy uses SI mass and speed", () => {
  assert.equal(kineticEnergyJ(1000, 10), 50000);
});

test("aerodynamic drag follows the square of speed", () => {
  const base = aerodynamicDragN({
    airDensityKgM3: 1.2, dragCoefficient: 0.4, frontalAreaM2: 2.5, speedMps: 10
  });
  const doubled = aerodynamicDragN({
    airDensityKgM3: 1.2, dragCoefficient: 0.4, frontalAreaM2: 2.5, speedMps: 20
  });
  assert.equal(doubled, base * 4);
});

test("static buoyancy margin is displaced-water mass minus loaded mass", () => {
  assert.equal(staticBuoyancyMarginKg({
    waterDensityKgM3: 1000, displacedVolumeM3: 2, totalMassKg: 1500
  }), 500);
});

test("CO2 estimate remains at outdoor concentration with no source", () => {
  const result = estimateCabinCo2Ppm({
    initialPpm: 420, outdoorPpm: 420, cabinVolumeM3: 3,
    ventilationFlowM3PerHour: 30, generationLitresPerHour: 0, elapsedHours: 1
  });
  assert.equal(result, 420);
});

test("CO2 estimate rises above outdoor concentration with a positive source", () => {
  const result = estimateCabinCo2Ppm({
    initialPpm: 420, outdoorPpm: 420, cabinVolumeM3: 3,
    ventilationFlowM3PerHour: 30, generationLitresPerHour: 10, elapsedHours: 1
  });
  assert.ok(result > 420);
});

test("invalid zero ventilation is rejected", () => {
  assert.throws(() => estimateCabinCo2Ppm({
    initialPpm: 420, outdoorPpm: 420, cabinVolumeM3: 3,
    ventilationFlowM3PerHour: 0, generationLitresPerHour: 0, elapsedHours: 1
  }), RangeError);
});

test("negative physical inputs are rejected", () => {
  assert.throws(() => kineticEnergyJ(1000, -1), RangeError);
  assert.throws(() => aerodynamicDragN({
    airDensityKgM3: 1.2, dragCoefficient: 0.4, frontalAreaM2: 2.5, speedMps: -1
  }), RangeError);
});
