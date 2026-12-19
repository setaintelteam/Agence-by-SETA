import test from "node:test";
import assert from "node:assert/strict";
import {
  compareVehicles, getUnknownSpecifications, getVehicle, vehicleRegistry
} from "../../src/lightspeed/vehicle-registry.mjs";

test("registry keeps the two XJs separate and preserves confirmed distinctions", () => {
  assert.equal(vehicleRegistry.length, 2);
  assert.equal(getVehicle("XJ-001").modelYear, 1995);
  assert.equal(getVehicle("XJ-001").transmission, "automatic");
  assert.equal(getVehicle("XJ-002").modelYear, null);
  assert.equal(getVehicle("XJ-002").transmission, "manual_5_speed");
});

test("engine displacement and unconfirmed equipment remain unknown", () => {
  for (const vehicle of vehicleRegistry) {
    assert.equal(vehicle.engineDisplacementL, null);
    assert.equal(vehicle.transferCase, null);
    assert.equal(vehicle.tireSpecification, null);
  }
});

test("reported lift retains unverified status", () => {
  const lift = getVehicle("XJ-001").suspensionLiftIn;
  assert.equal(lift.value, 4.5);
  assert.equal(lift.sourceStatus, "reported_unverified");
  assert.equal(getVehicle("XJ-002").suspensionLiftIn, null);
});

test("unknown specification query is explicit and vehicle-scoped", () => {
  assert.ok(getUnknownSpecifications("XJ-001").includes("engineDisplacementL"));
  assert.ok(getUnknownSpecifications("XJ-002").includes("modelYear"));
  assert.throws(() => getUnknownSpecifications("XJ-999"), RangeError);
});

test("comparison marks missing values incomplete instead of guessing", () => {
  const comparison = compareVehicles("XJ-001", "XJ-002");
  const transmission = comparison.find((item) => item.field === "transmission");
  const displacement = comparison.find((item) => item.field === "engineDisplacementL");
  assert.equal(transmission.comparison, "different_recorded_value");
  assert.equal(displacement.comparison, "incomplete");
});
