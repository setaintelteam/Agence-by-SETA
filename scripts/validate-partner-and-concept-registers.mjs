import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const partnerSchema = readJson("../schemas/partner-directory/1.0.0.schema.json");
const conceptSchema = readJson("../schemas/research-concept-note/1.0.0.schema.json");
const partners = readJson("../examples/partners/partner-directory-synthetic-1.0.0.json");
const concepts = readJson("../examples/research-concepts/concept-notes-synthetic-1.0.0.json");
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validatePartner = ajv.compile(partnerSchema);
const validateConcept = ajv.compile(conceptSchema);

function validatePartnerRegister(value) {
  const errors = [];
  if (!validatePartner(value)) errors.push(...(validatePartner.errors ?? []).map((e) => `${e.instancePath || "/"} ${e.message}`));
  const ids = new Set();
  for (const partner of value?.partners ?? []) {
    if (ids.has(partner.partner_id)) errors.push(`duplicate partner_id: ${partner.partner_id}`);
    ids.add(partner.partner_id);
    if (partner.relationship_status === "ACTIVE" && (partner.contact_permission !== "GRANTED" || partner.relationship_evidence?.length === 0)) {
      errors.push(`${partner.partner_id}: ACTIVE requires granted permission and relationship evidence`);
    }
    if (partner.contact_permission === "DECLINED" && ["CONTACTED", "DISCUSSION", "ACTIVE"].includes(partner.relationship_status)) {
      errors.push(`${partner.partner_id}: declined contact permission conflicts with active outreach or relationship status`);
    }
  }
  return { valid: errors.length === 0, errors };
}

function validateConceptRegister(value, partnerIds = new Set()) {
  const errors = [];
  const ids = new Set();
  for (const concept of value?.concepts ?? []) {
    if (!validateConcept(concept)) errors.push(...(validateConcept.errors ?? []).map((e) => `${concept.concept_id || "/"} ${e.instancePath || "/"} ${e.message}`));
    if (ids.has(concept.concept_id)) errors.push(`duplicate concept_id: ${concept.concept_id}`);
    ids.add(concept.concept_id);
    for (const partnerId of concept.partner_ids ?? []) if (!partnerIds.has(partnerId)) errors.push(`${concept.concept_id}: unresolved partner_id ${partnerId}`);
    const regulated = ["HUMAN_SUBJECTS", "ANIMAL_RESEARCH", "WET_LAB", "HARDWARE"].includes(concept.scope?.research_mode);
    if (["APPROVED", "ACTIVE"].includes(concept.status) && regulated && concept.ethics_review !== "APPROVED") {
      errors.push(`${concept.concept_id}: regulated scope cannot be approved or active without ethics_review APPROVED`);
    }
    if (concept.status === "ACTIVE" && concept.budget_status !== "APPROVED_WITH_CAP") {
      errors.push(`${concept.concept_id}: ACTIVE requires an approved budget cap`);
    }
  }
  return { valid: errors.length === 0, errors };
}

const partnerResult = validatePartnerRegister(partners);
assert.equal(partnerResult.valid, true, partnerResult.errors.join("\n"));
const partnerIds = new Set(partners.partners.map((p) => p.partner_id));
const conceptResult = validateConceptRegister(concepts, partnerIds);
assert.equal(conceptResult.valid, true, conceptResult.errors.join("\n"));

const duplicatePartner = structuredClone(partners);
duplicatePartner.partners.push(structuredClone(duplicatePartner.partners[0]));
assert.equal(validatePartnerRegister(duplicatePartner).valid, false);
const activeWithoutConsent = structuredClone(partners);
activeWithoutConsent.partners[0].relationship_status = "ACTIVE";
assert.equal(validatePartnerRegister(activeWithoutConsent).valid, false);
const declinedOutreach = structuredClone(partners);
declinedOutreach.partners[0].contact_permission = "DECLINED";
declinedOutreach.partners[0].relationship_status = "CONTACTED";
assert.equal(validatePartnerRegister(declinedOutreach).valid, false);
const duplicateConcept = structuredClone(concepts);
duplicateConcept.concepts.push(structuredClone(duplicateConcept.concepts[0]));
assert.equal(validateConceptRegister(duplicateConcept, partnerIds).valid, false);
const unknownPartner = structuredClone(concepts);
unknownPartner.concepts[0].partner_ids = ["sep-does-not-exist"];
assert.equal(validateConceptRegister(unknownPartner, partnerIds).valid, false);
const unreviewedHumanStudy = structuredClone(concepts);
unreviewedHumanStudy.concepts[0].scope.research_mode = "HUMAN_SUBJECTS";
unreviewedHumanStudy.concepts[0].status = "ACTIVE";
assert.equal(validateConceptRegister(unreviewedHumanStudy, partnerIds).valid, false);
const activeWithoutBudget = structuredClone(concepts);
activeWithoutBudget.concepts[0].status = "ACTIVE";
assert.equal(validateConceptRegister(activeWithoutBudget, partnerIds).valid, false);

console.log("Partner directory and research concept-note schema/invariant checks passed.");
