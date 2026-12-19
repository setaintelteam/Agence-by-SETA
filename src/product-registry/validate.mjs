import fs from "node:fs";

export const FAMILIES = ["IZETA", "IDETA", "IDELTA", "IDEV", "CORE", "OTHER"];
export const CLASSES = ["HW", "FW", "SW", "SVC", "DEV", "ACC", "DOC"];
export const LIFECYCLE_STATES = ["IDEA", "SPECIFIED", "DESIGNED", "PROTOTYPE", "TESTING", "VERIFIED", "PILOT", "RELEASED", "SUPPORTED", "PAUSED", "RETIRED"];
const LICENSE_STATES = ["ASSIGNED", "PENDING_REVIEW", "UNCONFIRMED", "NOT_APPLICABLE"];
const BRAND_STATES = ["CLEARED", "PENDING_REVIEW", "UNCONFIRMED", "NOT_APPLICABLE"];
const PRODUCT_ID = /^SETA-(IZETA|IDETA|IDELTA|IDEV|CORE|OTHER)-(HW|FW|SW|SVC|DEV|ACC|DOC)-[0-9]{4}$/;
const REGISTRY_ID = /^REG-[0-9]{4}-[0-9]{5}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

function isRealDate(value) {
  if (typeof value !== "string" || !DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0, 10) === value;
}

export function validateRegistry(registry) {
  const errors = [];
  const add = (path, message) => errors.push(`${path}: ${message}`);
  if (!registry || typeof registry !== "object" || Array.isArray(registry)) {
    return ["$: registry must be an object"];
  }
  if (registry.schema_version !== "1.0.0") add("schema_version", "must equal 1.0.0");
  if (typeof registry.registry_id !== "string" || !REGISTRY_ID.test(registry.registry_id)) add("registry_id", "must match REG-YYYY-NNNNN");
  if (typeof registry.generated_at !== "string" || !DATE_TIME.test(registry.generated_at) || Number.isNaN(Date.parse(registry.generated_at))) add("generated_at", "must be a valid UTC ISO date-time ending in Z");
  if (!Array.isArray(registry.products)) {
    add("products", "must be an array");
    return errors;
  }
  const seen = new Set();
  registry.products.forEach((p, i) => {
    const path = `products[${i}]`;
    if (!p || typeof p !== "object" || Array.isArray(p)) {
      add(path, "must be an object");
      return;
    }
    for (const field of ["product_id", "name", "family", "class", "description", "lifecycle_state", "owner_of_record", "product_steward", "created_date", "last_reviewed", "license_status", "brand_status"]) {
      if (!(field in p)) add(`${path}.${field}`, "is required");
    }
    if (typeof p.product_id !== "string" || !PRODUCT_ID.test(p.product_id)) add(`${path}.product_id`, "does not match the permanent Product ID format");
    else if (seen.has(p.product_id)) add(`${path}.product_id`, "must be unique within the registry");
    else seen.add(p.product_id);
    for (const [field, allowed] of [["family", FAMILIES], ["class", CLASSES], ["lifecycle_state", LIFECYCLE_STATES], ["license_status", LICENSE_STATES], ["brand_status", BRAND_STATES]]) {
      if (field in p && !allowed.includes(p[field])) add(`${path}.${field}`, `must be one of: ${allowed.join(", ")}`);
    }
    for (const field of ["name", "description", "owner_of_record", "product_steward"]) {
      if (field in p && (typeof p[field] !== "string" || p[field].trim().length === 0)) add(`${path}.${field}`, "must be a non-empty string");
    }
    for (const field of ["created_date", "last_reviewed"]) {
      if (field in p && !isRealDate(p[field])) add(`${path}.${field}`, "must be a real YYYY-MM-DD date");
    }
    for (const field of ["current_version", "hardware_model", "hardware_revision", "firmware_release", "repository_url"]) {
      if (field in p && p[field] !== null && typeof p[field] !== "string") add(`${path}.${field}`, "must be a string or null");
    }
    if (typeof p.repository_url === "string") {
      try { const u = new URL(p.repository_url); if (!["https:", "http:"].includes(u.protocol)) throw new Error(); }
      catch { add(`${path}.repository_url`, "must be an HTTP(S) URL"); }
    }
    for (const field of ["evidence_refs", "notes"]) {
      if (field in p && (!Array.isArray(p[field]) || p[field].some(v => typeof v !== "string"))) add(`${path}.${field}`, "must be an array of strings");
    }
    if (p.lifecycle_state === "RELEASED" || p.lifecycle_state === "SUPPORTED") {
      if (!Array.isArray(p.evidence_refs) || p.evidence_refs.length === 0) add(`${path}.evidence_refs`, "release/support states require at least one evidence reference");
    }
  });
  return errors;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const file = process.argv[2] ?? "data/product-registry/registry-1.0.0.json";
  try {
    const registry = JSON.parse(fs.readFileSync(file, "utf8"));
    const errors = validateRegistry(registry);
    if (errors.length) {
      console.error(`Product registry invalid (${errors.length} issue(s)):`);
      for (const error of errors) console.error(`- ${error}`);
      process.exitCode = 1;
    } else {
      console.log(`Product registry valid: ${registry.products.length} product record(s), schema ${registry.schema_version}.`);
    }
  } catch (error) {
    console.error(`Unable to validate product registry: ${error.message}`);
    process.exitCode = 1;
  }
}
