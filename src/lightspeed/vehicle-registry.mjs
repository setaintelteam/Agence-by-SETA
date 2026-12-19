/**
 * Two separately maintained XJ records. Unknown specifications stay null;
 * reported but unverified observations retain explicit provenance.
 */
export const vehicleRegistry = Object.freeze([
  Object.freeze({
    vehicleId: "XJ-001",
    make: "Jeep",
    model: "Cherokee XJ",
    modelYear: 1995,
    engineConfiguration: "straight-six",
    engineDisplacementL: null,
    transmission: "automatic",
    transferCase: null,
    axleConfiguration: null,
    axleRatios: null,
    suspensionLiftIn: Object.freeze({
      value: 4.5,
      sourceStatus: "reported_unverified",
      note: "Previously reported; requires physical confirmation."
    }),
    tireSpecification: null,
    curbMassKg: null,
    grossVehicleMassKg: null,
    dataStatus: "partially_known"
  }),
  Object.freeze({
    vehicleId: "XJ-002",
    make: "Jeep",
    model: "Cherokee XJ",
    modelYear: null,
    engineConfiguration: "straight-six",
    engineDisplacementL: null,
    transmission: "manual_5_speed",
    transferCase: null,
    axleConfiguration: null,
    axleRatios: null,
    suspensionLiftIn: null,
    tireSpecification: null,
    curbMassKg: null,
    grossVehicleMassKg: null,
    dataStatus: "partially_known"
  })
]);

export function getVehicle(vehicleId) {
  return vehicleRegistry.find((vehicle) => vehicle.vehicleId === vehicleId) ?? null;
}

export function getUnknownSpecifications(vehicleId) {
  const vehicle = getVehicle(vehicleId);
  if (!vehicle) throw new RangeError(`Unknown vehicleId: ${vehicleId}`);
  return Object.entries(vehicle)
    .filter(([key, value]) => value === null && key !== "dataStatus")
    .map(([key]) => key);
}

/**
 * Returns a presentation-safe comparison; it does not infer equivalence
 * from missing values or merge the two vehicle records.
 */
export function compareVehicles(firstId, secondId) {
  const first = getVehicle(firstId);
  const second = getVehicle(secondId);
  if (!first || !second) throw new RangeError("Both vehicle IDs must exist in the registry");
  const fields = ["modelYear", "engineConfiguration", "engineDisplacementL", "transmission",
    "transferCase", "axleConfiguration", "axleRatios", "suspensionLiftIn",
    "tireSpecification", "curbMassKg", "grossVehicleMassKg"];
  return fields.map((field) => ({
    field,
    first: first[field],
    second: second[field],
    comparison: first[field] === null || second[field] === null ? "incomplete" :
      JSON.stringify(first[field]) === JSON.stringify(second[field]) ? "same_recorded_value" : "different_recorded_value"
  }));
}
