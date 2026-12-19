import test from "node:test";
import assert from "node:assert/strict";
import { simulateElectromagneticAssist } from "../src/lse-001/electromagnetic-assist.mjs";

const base = Object.freeze({
  busVoltageV: 400,
  requestedTorqueNm: 100,
  motorSpeedRadPerSec: 100,
  efficiency: 0.9,
  currentLimitA: 100,
  torqueLimitNm: 150,
  batteryCapacityWh: 20_000,
  stateOfCharge: 0.8,
  auxiliaryPowerW: 200,
  durationSeconds: 10,
  ambientTempC: 20,
  motorTempC: 25,
  thermalResistanceKPerW: 0.08,
  thermalCapacitanceJPerK: 12_000
});

test("computes an unconstrained requested torque point", () => {
  const result = simulateElectromagneticAssist(base);
  assert.ok(Math.abs(result.actualTorqueNm - 100) < 1e-9);
  assert.ok(Math.abs(result.motorMechanicalPowerW - 10_000) < 1e-9);
  assert.equal(result.evidenceClass, "SIMULATED");
});

test("never exceeds configured current limit", () => {
  const result = simulateElectromagneticAssist({ ...base, currentLimitA: 10 });
  assert.ok(result.motorCurrentA <= 10);
  assert.equal(result.limits.currentLimited, true);
});

test("never exceeds configured torque limit", () => {
  const result = simulateElectromagneticAssist({ ...base, requestedTorqueNm: 200 });
  assert.ok(result.actualTorqueNm <= 150);
  assert.equal(result.limits.torqueLimited, true);
});

test("motor mechanical output is bounded by electrical input and efficiency", () => {
  const result = simulateElectromagneticAssist(base);
  assert.ok(result.motorMechanicalPowerW <= result.motorElectricalPowerW * base.efficiency + 1e-9);
  assert.ok(result.motorMechanicalPowerW <= result.requestedMechanicalPowerW + 1e-9);
});

test("battery accounting includes auxiliary power", () => {
  const result = simulateElectromagneticAssist(base);
  assert.ok(Math.abs(result.batteryPowerW - (result.motorElectricalPowerW + 200)) < 1e-9);
  assert.ok(result.energyConsumedWh > (result.motorElectricalPowerW * 10) / 3600);
  assert.ok(result.nextStateOfCharge < result.stateOfCharge);
});

test("empty battery and auxiliary load prevent motor draw", () => {
  const result = simulateElectromagneticAssist({ ...base, stateOfCharge: 0 });
  assert.equal(result.motorCurrentA, 0);
  assert.equal(result.motorMechanicalPowerW, 0);
  assert.equal(result.nextStateOfCharge, 0);
});

test("thermal response is finite and deterministic", () => {
  const first = simulateElectromagneticAssist(base);
  const second = simulateElectromagneticAssist(base);
  assert.equal(first.nextMotorTempC, second.nextMotorTempC);
  assert.ok(Number.isFinite(first.nextMotorTempC));
  assert.ok(first.nextMotorTempC >= base.ambientTempC);
});

test("rejects zero speed because stall behavior is not modeled", () => {
  assert.throws(
    () => simulateElectromagneticAssist({ ...base, motorSpeedRadPerSec: 0 }),
    /motorSpeedRadPerSec/
  );
});

test("rejects invalid efficiency and state of charge", () => {
  assert.throws(() => simulateElectromagneticAssist({ ...base, efficiency: 0 }), /efficiency/);
  assert.throws(() => simulateElectromagneticAssist({ ...base, stateOfCharge: 1.1 }), /stateOfCharge/);
});

test("rejects non-finite and negative physical inputs", () => {
  assert.throws(() => simulateElectromagneticAssist({ ...base, busVoltageV: NaN }), /busVoltageV/);
  assert.throws(() => simulateElectromagneticAssist({ ...base, auxiliaryPowerW: -1 }), /auxiliaryPowerW/);
});

test("does not consume more battery energy than is available", () => {
  const result = simulateElectromagneticAssist({
    ...base,
    stateOfCharge: 0.00001,
    durationSeconds: 60,
    auxiliaryPowerW: 500
  });
  assert.ok(result.energyConsumedWh <= base.batteryCapacityWh * 0.00001 + 1e-12);
  assert.ok(result.nextStateOfCharge >= 0);
  assert.equal(result.limits.auxiliaryLoadShed, true);
});
