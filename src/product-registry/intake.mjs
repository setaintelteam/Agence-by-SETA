import { FAMILIES, CLASSES, LIFECYCLE_STATES } from "./validate.mjs";

const STATUSES = ["SUBMITTED", "IN_REVIEW", "NEEDS_INFORMATION", "APPROVED", "REJECTED", "ALLOCATED"];
const REVIEW_STATES = {
  ownership_review: ["PENDING", "CONFIRMED", "DISPUTED", "NOT_APPLICABLE"],
  license_review: ["PENDING", "CLEARED", "RESTRICTED", "NOT_APPLICABLE"],
  brand_review: ["PENDING", "CLEARED", "RESTRICTED", "NOT_APPLICABLE"]
};
const TRANSITIONS = {
  IDEA: ["SPECIFIED", "PAUSED", "RETIRED"],
  SPECIFIED: ["DESIGNED", "PAUSED", "RETIRED"],
  DESIGNED: ["PROTOTYPE", "PAUSED", "RETIRED"],
  PROTOTYPE: ["TESTING", "PAUSED", "RETIRED"],
  TESTING: ["VERIFIED", "PAUSED", "RETIRED"],
  VERIFIED: ["PILOT", "PAUSED", "RETIRED"],
  PILOT: ["RELEASED", "PAUSED", "RETIRED"],
  RELEASED: ["SUPPORTED", "PAUSED", "RETIRED"],
  SUPPORTED: ["PAUSED", "RETIRED"],
  PAUSED: ["IDEA", "SPECIFIED", "DESIGNED", "PROTOTYPE", "TESTING", "VERIFIED", "PILOT", "RELEASED", "SUPPORTED", "RETIRED"],
  RETIRED: []
};

export function validateIntake(record) {
  const errors = [];
  const required = ["intake_id", "submitted_at", "submitted_by", "name", "family", "class", "description", "proposed_owner", "proposed_steward", "ownership_review", "license_review", "brand_review", "status"];
  if (!record || typeof record !== "object" || Array.isArray(record)) return ["intake: must be an object"];
  for (const key of required) if (!(key in record)) errors.push(`${key}: required`);
  if (typeof record.intake_id !== "string" || !/^INT-[0-9]{4}-[0-9]{5}$/.test(record.intake_id)) errors.push("intake_id: invalid format");
  if (typeof record.submitted_at !== "string" || Number.isNaN(Date.parse(record.submitted_at))) errors.push("submitted_at: must be a parseable date-time");
  for (const key of ["submitted_by", "name", "description", "proposed_owner", "proposed_steward"]) {
    if (typeof record[key] !== "string" || !record[key].trim()) errors.push(`${key}: must be non-empty`);
  }
  if (!FAMILIES.includes(record.family)) errors.push("family: unsupported value");
  if (!CLASSES.includes(record.class)) errors.push("class: unsupported value");
  if (!STATUSES.includes(record.status)) errors.push("status: unsupported value");
  for (const [key, allowed] of Object.entries(REVIEW_STATES)) if (!allowed.includes(record[key])) errors.push(`${key}: unsupported value`);
  if (record.evidence_refs !== undefined && (!Array.isArray(record.evidence_refs) || record.evidence_refs.some(x => typeof x !== "string" || !x.trim()))) errors.push("evidence_refs: must contain non-empty strings");
  if (record.notes !== undefined && (!Array.isArray(record.notes) || record.notes.some(x => typeof x !== "string"))) errors.push("notes: must be strings");
  if (record.status === "APPROVED" || record.status === "ALLOCATED") {
    if (!["CONFIRMED", "NOT_APPLICABLE"].includes(record.ownership_review)) errors.push("ownership_review: approval requires confirmed or not applicable review");
    if (!["CLEARED", "NOT_APPLICABLE"].includes(record.license_review)) errors.push("license_review: approval requires cleared or not applicable review");
    if (!["CLEARED", "NOT_APPLICABLE"].includes(record.brand_review)) errors.push("brand_review: approval requires cleared or not applicable review");
    if (!record.decision_ref || typeof record.decision_ref !== "string") errors.push("decision_ref: approval requires a decision evidence reference");
  }
  return errors;
}

export function findDuplicateProducts(intake, registry) {
  const norm = value => String(value ?? "").trim().toLocaleLowerCase("en-US").replace(/\\s+/g, " ");
  const name = norm(intake?.name);
  if (!name || !Array.isArray(registry?.products)) return [];
  return registry.products.filter(p => norm(p.name) === name).map(p => p.product_id);
}

export function allocateProductId(intake, registry) {
  if (validateIntake(intake).length) throw new Error("Cannot allocate: intake record is invalid");
  if (intake.status !== "APPROVED") throw new Error("Cannot allocate: intake must be APPROVED");
  if (findDuplicateProducts(intake, registry).length) throw new Error("Cannot allocate: product name already exists");
  if (!Array.isArray(registry?.products)) throw new Error("Cannot allocate: registry products must be an array");
  const prefix = `SETA-${intake.family}-${intake.class}-`;
  const used = new Set(registry.products.map(p => p.product_id));
  let sequence = 1;
  while (used.has(`${prefix}${String(sequence).padStart(4, "0")}`)) sequence++;
  if (sequence > 9999) throw new Error("Cannot allocate: identifier sequence exhausted");
  return `${prefix}${String(sequence).padStart(4, "0")}`;
}

export function validateLifecycleTransition(from, to) {
  if (!LIFECYCLE_STATES.includes(from) || !LIFECYCLE_STATES.includes(to)) return { valid: false, reason: "Unknown lifecycle state" };
  if (!TRANSITIONS[from].includes(to)) return { valid: false, reason: `Transition ${from} -> ${to} is not permitted` };
  return { valid: true, reason: null };
}

export function createDecisionEvent({ intake_id, decision, actor, decided_at, evidence_ref }) {
  if (typeof intake_id !== "string" || !/^INT-[0-9]{4}-[0-9]{5}$/.test(intake_id)) throw new Error("A valid intake_id is required");
  if (!["APPROVED", "REJECTED", "NEEDS_INFORMATION"].includes(decision)) throw new Error("Unsupported decision");
  if (typeof actor !== "string" || !actor.trim()) throw new Error("Decision actor is required");
  if (typeof decided_at !== "string" || Number.isNaN(Date.parse(decided_at))) throw new Error("A valid decision timestamp is required");
  if (typeof evidence_ref !== "string" || !evidence_ref.trim()) throw new Error("Decision evidence reference is required");
  return Object.freeze({ event_type: "INTAKE_DECISION", intake_id, decision, actor, decided_at, evidence_ref });
}
