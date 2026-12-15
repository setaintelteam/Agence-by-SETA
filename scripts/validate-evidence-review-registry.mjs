import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schema = readJson("../schemas/evidence-review-registry/1.0.0.schema.json");
const registry = readJson("../examples/evidence/evidence-review-register-synthetic-1.0.0.json");
const funding = readJson("../examples/funding/opportunity-register-synthetic-1.0.0.json");
const concepts = readJson("../examples/research-concepts/concept-notes-synthetic-1.0.0.json");
const partners = readJson("../examples/partners/partner-directory-synthetic-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validateSchema = ajv.compile(schema);

function validateRegistry(value, knownSubjects) {
  const errors = [];
  if (!validateSchema(value)) errors.push(...(validateSchema.errors ?? []).map((e) => `${e.instancePath || "/"} ${e.message}`));
  const evidenceIds = new Set();
  for (const source of value?.sources ?? []) {
    if (evidenceIds.has(source.evidence_id)) errors.push(`duplicate evidence_id: ${source.evidence_id}`);
    evidenceIds.add(source.evidence_id);
    if (source.capture_status === "SNAPSHOT_STORED") {
      if (!source.artifact_path?.startsWith("evidence/") || source.artifact_path.includes("..") || source.artifact_path.startsWith("/")) errors.push(`${source.evidence_id}: stored artifact must be a safe repository-relative evidence/ path`);
      if (!/^[a-f0-9]{64}$/.test(source.sha256 ?? "")) errors.push(`${source.evidence_id}: stored snapshot requires a SHA-256 digest`);
    }
    if (source.capture_status === "METADATA_ONLY" && (source.artifact_path || source.sha256)) errors.push(`${source.evidence_id}: metadata-only record cannot claim a stored snapshot or digest`);
    if (!knownSubjects[source.subject_kind]?.has(source.subject_id)) errors.push(`${source.evidence_id}: unknown subject ${source.subject_kind}:${source.subject_id}`);
  }
  const reviewIds = new Set();
  for (const review of value?.reviews ?? []) {
    if (reviewIds.has(review.review_id)) errors.push(`duplicate review_id: ${review.review_id}`);
    reviewIds.add(review.review_id);
    if (!knownSubjects[review.subject_kind]?.has(review.subject_id)) errors.push(`${review.review_id}: unknown subject ${review.subject_kind}:${review.subject_id}`);
    for (const evidenceId of review.evidence_ids ?? []) if (!evidenceIds.has(evidenceId)) errors.push(`${review.review_id}: unresolved evidence_id ${evidenceId}`);
    if (review.status === "APPROVED") {
      if (review.reviewer_ref === "unassigned" || review.reviewer_role === "UNASSIGNED" || review.independence !== "INDEPENDENT" || review.conflict_status !== "DECLARED_NONE" || !review.reviewed_at || review.evidence_ids.length === 0) {
        errors.push(`${review.review_id}: APPROVED requires named reviewer reference, independent status, declared no conflict, review timestamp, and evidence`);
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

const knownSubjects = {
  FUNDING_OPPORTUNITY: new Set(funding.opportunities.map((x) => x.opportunity_id)),
  RESEARCH_CONCEPT: new Set(concepts.concepts.map((x) => x.concept_id)),
  PARTNER: new Set(partners.partners.map((x) => x.partner_id)),
  GENERAL: new Set(["seta-general-research-operations"])
};
const result = validateRegistry(registry, knownSubjects);
assert.equal(result.valid, true, result.errors.join("\n"));

const duplicateSource = structuredClone(registry);
duplicateSource.sources.push(structuredClone(duplicateSource.sources[0]));
assert.equal(validateRegistry(duplicateSource, knownSubjects).valid, false);
const missingSnapshotDigest = structuredClone(registry);
missingSnapshotDigest.sources[0].capture_status = "SNAPSHOT_STORED";
missingSnapshotDigest.sources[0].artifact_path = "evidence/example.html";
assert.equal(validateRegistry(missingSnapshotDigest, knownSubjects).valid, false);
const traversalPath = structuredClone(registry);
traversalPath.sources[0].capture_status = "SNAPSHOT_STORED";
traversalPath.sources[0].artifact_path = "evidence/../secrets.txt";
traversalPath.sources[0].sha256 = "a".repeat(64);
assert.equal(validateRegistry(traversalPath, knownSubjects).valid, false);
const unresolvedEvidence = structuredClone(registry);
unresolvedEvidence.reviews[0].evidence_ids.push("see-not-present");
assert.equal(validateRegistry(unresolvedEvidence, knownSubjects).valid, false);
const selfApproved = structuredClone(registry);
Object.assign(selfApproved.reviews[0], {
  status: "APPROVED",
  reviewer_ref: "owner",
  reviewer_role: "INDEPENDENT_REVIEWER",
  independence: "SELF_REVIEW",
  conflict_status: "DECLARED_NONE",
  reviewed_at: "2026-12-14T00:00:00Z"
});
assert.equal(validateRegistry(selfApproved, knownSubjects).valid, false);
const approvedWithoutEvidence = structuredClone(registry);
Object.assign(approvedWithoutEvidence.reviews[0], {
  status: "APPROVED",
  reviewer_ref: "reviewer-001",
  reviewer_role: "INDEPENDENT_REVIEWER",
  independence: "INDEPENDENT",
  conflict_status: "DECLARED_NONE",
  reviewed_at: "2026-12-14T00:00:00Z",
  evidence_ids: []
});
assert.equal(validateRegistry(approvedWithoutEvidence, knownSubjects).valid, false);
console.log("Evidence provenance and review registry schema/invariant checks passed.");
