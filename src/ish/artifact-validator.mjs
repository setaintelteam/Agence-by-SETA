const ARTIFACT_TYPES = new Set([
  "ish.profile", "ish.policy", "ish.permission-grant", "ish.moderation-case",
  "ish.tournament-ruleset", "ish.release-manifest", "ish.audit-event",
  "ish.validation-report"
]);
const ENVIRONMENTS = new Set(["local", "test", "staging", "production"]);
const LIFECYCLES = new Set(["draft", "validated", "approved", "active", "suspended", "retired"]);
const ID_PATTERN = /^ISH-[A-Z0-9-]{6,64}$/;
const VERSION_PATTERN = /^\d+\.\d+\.\d+$/;
const DIGEST_PATTERN = /^[a-f0-9]{64}$/;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function validateIshArtifact(value) {
  const errors = [];
  if (!isRecord(value)) return { valid: false, errors: ["artifact must be an object"] };

  const allowed = ["artifact_id", "artifact_type", "schema_version", "scope", "lifecycle", "provenance", "content"];
  for (const key of Object.keys(value)) if (!allowed.includes(key)) errors.push(`unknown property: ${key}`);
  for (const key of ["artifact_id", "artifact_type", "schema_version", "scope", "lifecycle", "provenance", "content"]) {
    if (!(key in value)) errors.push(`missing required property: ${key}`);
  }

  if (typeof value.artifact_id !== "string" || !ID_PATTERN.test(value.artifact_id)) errors.push("artifact_id has an invalid format");
  if (!ARTIFACT_TYPES.has(value.artifact_type)) errors.push("artifact_type is unsupported");
  if (typeof value.schema_version !== "string" || !VERSION_PATTERN.test(value.schema_version)) errors.push("schema_version must use semantic version notation");
  if (!isRecord(value.scope)) {
    errors.push("scope must be an object");
  } else {
    for (const key of Object.keys(value.scope)) if (!["environment", "resource_id", "game_id", "tournament_id"].includes(key)) errors.push(`unknown scope property: ${key}`);
    if (!ENVIRONMENTS.has(value.scope.environment)) errors.push("scope.environment is unsupported");
    if (typeof value.scope.resource_id !== "string" || value.scope.resource_id.trim().length === 0 || value.scope.resource_id.length > 160) errors.push("scope.resource_id is required and limited to 160 characters");
    for (const key of ["game_id", "tournament_id"]) if (key in value.scope && (typeof value.scope[key] !== "string" || value.scope[key].length > 160)) errors.push(`scope.${key} must be a string of at most 160 characters`);
  }
  if (!LIFECYCLES.has(value.lifecycle)) errors.push("lifecycle is unsupported");
  if (!isRecord(value.provenance)) {
    errors.push("provenance must be an object");
  } else {
    for (const key of Object.keys(value.provenance)) if (!["created_at", "created_by", "policy_version", "content_digest", "source_ref"].includes(key)) errors.push(`unknown provenance property: ${key}`);
    if (typeof value.provenance.created_at !== "string" || Number.isNaN(Date.parse(value.provenance.created_at))) errors.push("provenance.created_at must be a date-time string");
    if (typeof value.provenance.created_by !== "string" || !value.provenance.created_by.trim() || value.provenance.created_by.length > 160) errors.push("provenance.created_by is required and limited to 160 characters");
    if (typeof value.provenance.policy_version !== "string" || !value.provenance.policy_version.trim() || value.provenance.policy_version.length > 40) errors.push("provenance.policy_version is required and limited to 40 characters");
    if ("content_digest" in value.provenance && (typeof value.provenance.content_digest !== "string" || !DIGEST_PATTERN.test(value.provenance.content_digest))) errors.push("provenance.content_digest must be a lowercase SHA-256 hex digest");
    if ("source_ref" in value.provenance && (typeof value.provenance.source_ref !== "string" || value.provenance.source_ref.length > 500)) errors.push("provenance.source_ref must be a string of at most 500 characters");
  }
  if (!isRecord(value.content)) errors.push("content must be an object");

  return { valid: errors.length === 0, errors };
}
