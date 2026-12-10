import { normalizeExecutionClassification, assertExecutionClassMatch } from "./classification.mjs";

const own = (value, key) => Object.hasOwn(value, key);

/**
 * Build a resource-allocation record without inferring execution class from
 * resource names, device labels, target FPS, or resource quantities.
 */
export function createResourceAllocationRecord(input) {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    return { valid: false, record: null, errors: ["allocation_record_object_required"] };
  }
  if (typeof input.allocation_id !== "string" || input.allocation_id.length === 0) {
    return { valid: false, record: null, errors: ["allocation_id_required"] };
  }

  const requested = normalizeExecutionClassification(input.requested_execution_classification);
  const observed = normalizeExecutionClassification(input.observed_execution_classification);
  const errors = [
    ...requested.errors.map((error) => `requested_${error}`),
    ...observed.errors.map((error) => `observed_${error}`)
  ];
  if (errors.length) return { valid: false, record: null, errors };

  // Unknown is a deliberate non-assertion; only two explicit classes are compared.
  if (requested.classification.execution_class !== "unknown" &&
      observed.classification.execution_class !== "unknown") {
    const match = assertExecutionClassMatch(
      requested.classification.execution_class,
      observed.classification.execution_class
    );
    if (!match.valid) errors.push(match.error);
  }
  if (errors.length) return { valid: false, record: null, errors };

  const record = {
    allocation_record_version: "1.0.0",
    allocation_id: input.allocation_id,
    requested_execution_classification: requested.classification,
    observed_execution_classification: observed.classification
  };
  if (own(input, "resource_label")) {
    if (typeof input.resource_label !== "string") {
      return { valid: false, record: null, errors: ["resource_label_must_be_string"] };
    }
    record.resource_label = input.resource_label;
  }
  if (own(input, "target_fps")) {
    if (!Number.isFinite(input.target_fps) || input.target_fps < 0) {
      return { valid: false, record: null, errors: ["target_fps_must_be_non_negative_number"] };
    }
    record.target_fps = input.target_fps;
  }
  return { valid: true, record, errors: [] };
}

/** Legacy allocation records without either class normalize to unknown. */
export function normalizeResourceAllocationRecord(input) {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    return { valid: false, record: null, errors: ["allocation_record_object_required"] };
  }
  return createResourceAllocationRecord({
    allocation_id: input.allocation_id,
    requested_execution_classification: input.requested_execution_classification,
    observed_execution_classification: input.observed_execution_classification,
    ...(own(input, "resource_label") ? { resource_label: input.resource_label } : {}),
    ...(own(input, "target_fps") ? { target_fps: input.target_fps } : {})
  });
}
