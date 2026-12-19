import test from "node:test";
import assert from "node:assert/strict";
import {
  createInspectionWorksheet, getDependencyNotes, getVehicleIds, listInspectionSlots
} from "../../src/lightspeed/mechanical-catalog.mjs";

test("inspection catalog provides slots across mechanical systems", () => {
  const systems = new Set(listInspectionSlots().map((item) => item.system));
  for (const expected of ["engine", "transmission", "transfer_case", "axle", "suspension", "steering", "brakes", "wheels_tires"]) {
    assert.ok(systems.has(expected), `missing system ${expected}`);
  }
});

test("vehicle-specific worksheets are independent and start unknown", () => {
  const first = createInspectionWorksheet("XJ-001");
  const second = createInspectionWorksheet("XJ-002");
  assert.equal(first.vehicleId, "XJ-001");
  assert.equal(first.vehicleIdentity.modelYear, 1995);
  assert.equal(second.vehicleIdentity.modelYear, null);
  assert.equal(first.components.length, second.components.length);
  assert.ok(first.components.every((component) => component.status === "unknown" && component.specification.value === null));
  first.components[0].status = "observed";
  assert.equal(second.components[0].status, "unknown");
});

test("system filter returns only requested inspection slots", () => {
  const slots = listInspectionSlots("transmission");
  assert.ok(slots.length > 0);
  assert.ok(slots.every((slot) => slot.system === "transmission"));
  assert.throws(() => listInspectionSlots("warp_drive"), RangeError);
});

test("dependency notes are qualified rather than asserting installed equipment", () => {
  const notes = getDependencyNotes("transfer_case");
  assert.ok(notes.length > 0);
  assert.ok(notes.every((note) => note.qualification.length > 0));
  assert.throws(() => getDependencyNotes("warp_drive"), RangeError);
});

test("vehicle IDs are drawn from the existing separate registry", () => {
  assert.deepEqual(getVehicleIds(), ["XJ-001", "XJ-002"]);
  assert.throws(() => createInspectionWorksheet("XJ-999"), RangeError);
});
