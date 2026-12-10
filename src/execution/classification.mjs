const CLASSES = new Set(["unknown", "simulation", "virtual", "physical"]);

/**
 * Normalize a declared execution classification.
 * Missing legacy metadata is always unknown; mode, device labels, and payload
 * contents are deliberately not used to infer a class.
 */
export function normalizeExecutionClassification(input) {
  if (input === undefined || input === null) {
    return { valid: true, classification: { classification_version: "1.0.0", execution_class: "unknown" }, errors: [] };
  }
  if (typeof input !== "object" || Array.isArray(input)) {
    return { valid: false, classification: null, errors: ["classification_object_required"] };
  }
  const allowed = new Set(["classification_version", "execution_class", "evidence_refs"]);
  const errors = Object.keys(input).filter((key) => !allowed.has(key)).map((key) => `unexpected_field:${key}`);
  if (input.classification_version !== "1.0.0") errors.push("unsupported_classification_version");
  if (!CLASSES.has(input.execution_class)) errors.push("invalid_execution_class");
  if (input.evidence_refs !== undefined) {
    if (!Array.isArray(input.evidence_refs) || input.evidence_refs.some((ref) => typeof ref !== "string" || ref.length === 0)) {
      errors.push("invalid_evidence_refs");
    } else if (new Set(input.evidence_refs).size !== input.evidence_refs.length) {
      errors.push("duplicate_evidence_ref");
    }
  }
  if (input.execution_class === "physical" && (!Array.isArray(input.evidence_refs) || input.evidence_refs.length === 0)) {
    errors.push("physical_class_requires_evidence_reference");
  }
  if (errors.length) return { valid: false, classification: null, errors };
  const classification = {
    classification_version: "1.0.0",
    execution_class: input.execution_class
  };
  if (input.evidence_refs !== undefined) classification.evidence_refs = [...input.evidence_refs];
  return { valid: true, classification, errors: [] };
}

/** Reject an attempted relabeling between two explicit execution classes. */
export function assertExecutionClassMatch(requested, observed) {
  if (!CLASSES.has(requested) || !CLASSES.has(observed)) {
    return { valid: false, error: "invalid_execution_class" };
  }
  if (requested !== observed) {
    return { valid: false, error: "execution_class_mismatch" };
  }
  return { valid: true };
}
