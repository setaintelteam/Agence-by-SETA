import { vehicleRegistry, getVehicle } from "./vehicle-registry.mjs";

/**
 * Inspection slots are prompts, not claims that a particular part or option
 * is fitted. Confirm identity and configuration on each physical vehicle.
 */
export const mechanicalInspectionCatalog = Object.freeze([
  { componentId: "ENG-001", system: "engine", name: "Engine identification", prompts: ["Record casting/serial identifiers where safely accessible.", "Verify displacement from reliable documentation or measurement.", "Record fuel, ignition and cooling configuration."] },
  { componentId: "ENG-002", system: "engine", name: "Engine condition records", prompts: ["Record service history and observed leaks.", "Record diagnostic codes and measured values with source and date."] },
  { componentId: "TRN-001", system: "transmission", name: "Transmission identification", prompts: ["Verify transmission model and identification markings.", "Record gear count and control type from direct observation."] },
  { componentId: "TCASE-001", system: "transfer_case", name: "Transfer-case identification", prompts: ["Verify whether a transfer case is fitted.", "Record model, ratios and shift arrangement only after confirmation."] },
  { componentId: "AXLE-001", system: "axle", name: "Axle identification", prompts: ["Identify front and rear axle assemblies independently.", "Record differential type and verified gear ratio."] },
  { componentId: "SUSP-001", system: "suspension", name: "Suspension configuration", prompts: ["Measure lift only against a documented reference method.", "Record spring, shock and control-arm identifiers.", "Record alignment measurements from a qualified inspection."] },
  { componentId: "STR-001", system: "steering", name: "Steering system", prompts: ["Record steering linkage and steering gear identifiers.", "Record inspected condition and measured play using a qualified procedure."] },
  { componentId: "BRK-001", system: "brakes", name: "Brake system", prompts: ["Record front/rear brake configuration from inspection.", "Record component condition and service measurements from a qualified technician."] },
  { componentId: "WHL-001", system: "wheels_tires", name: "Wheel and tire measurements", prompts: ["Record tire size, load rating, speed rating and date codes.", "Record wheel size, offset and load rating from markings or documentation."] },
  { componentId: "BODY-001", system: "body", name: "Body and structure", prompts: ["Record corrosion and structural inspection findings.", "Record any modifications with photographs and dates."] },
  { componentId: "ELEC-001", system: "electrical", name: "Electrical system", prompts: ["Record battery and charging-system measurements.", "Document added wiring and accessory circuits."] },
  { componentId: "SAFE-001", system: "safety", name: "Safety equipment", prompts: ["Record restraints, seats, lighting and required safety equipment.", "Document inspection status without inferring roadworthiness."] }
].map((item) => Object.freeze({ ...item, prompts: Object.freeze([...item.prompts]) })));

export const mechanicalDependencyNotes = Object.freeze([
  { from: "engine", to: "transmission", relationship: "powertrain interface", qualification: "Verify actual configuration; catalog relationship only." },
  { from: "transmission", to: "transfer_case", relationship: "possible driveline interface", qualification: "Applicability depends on verified drivetrain configuration." },
  { from: "transfer_case", to: "axle", relationship: "possible torque distribution path", qualification: "Do not infer a fitted transfer case or axle type." },
  { from: "suspension", to: "steering", relationship: "geometry and motion interaction", qualification: "Requires measured geometry and professional review." },
  { from: "wheels_tires", to: "brakes", relationship: "wheel packaging and interface", qualification: "Compatibility must be verified from actual parts and specifications." },
  { from: "wheels_tires", to: "suspension", relationship: "clearance and motion interaction", qualification: "Requires measured tire envelope and suspension travel." }
].map((item) => Object.freeze(item)));

export function listInspectionSlots(system = null) {
  if (system !== null && !mechanicalInspectionCatalog.some((item) => item.system === system)) {
    throw new RangeError(`Unknown mechanical system: ${system}`);
  }
  return mechanicalInspectionCatalog.filter((item) => system === null || item.system === system);
}

/**
 * Creates a vehicle-specific blank inspection worksheet. Every slot begins
 * unknown; this does not assert that the listed component exists on the XJ.
 */
export function createInspectionWorksheet(vehicleId) {
  const vehicle = getVehicle(vehicleId);
  if (!vehicle) throw new RangeError(`Unknown vehicleId: ${vehicleId}`);
  return {
    vehicleId,
    vehicleIdentity: { make: vehicle.make, model: vehicle.model, modelYear: vehicle.modelYear },
    recordStatus: "inspection_template",
    components: mechanicalInspectionCatalog.map(({ componentId, system, name, prompts }) => ({
      componentId,
      system,
      name,
      status: "unknown",
      specification: { value: null, unit: "not_recorded" },
      prompts: [...prompts],
      source: null,
      observedAt: null
    }))
  };
}

export function getDependencyNotes(system) {
  const knownSystems = new Set(mechanicalInspectionCatalog.map((item) => item.system));
  if (!knownSystems.has(system)) throw new RangeError(`Unknown mechanical system: ${system}`);
  return mechanicalDependencyNotes.filter((item) => item.from === system || item.to === system);
}

export function getVehicleIds() {
  return vehicleRegistry.map((vehicle) => vehicle.vehicleId);
}
