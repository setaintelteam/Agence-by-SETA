import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const schema = JSON.parse(readFileSync(new URL('../../schemas/vitalistics/cancer-biology-evidence-graph.schema.json', import.meta.url), 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: 'full' });
const validateSchema = ajv.compile(schema);

export function validateCancerEvidenceGraph(graph) {
  if (!validateSchema(graph)) {
    return { valid: false, errors: (validateSchema.errors ?? []).map((error) => ({
      code: 'SCHEMA_VALIDATION_FAILED',
      path: error.instancePath,
      message: error.message ?? 'Schema validation failed.'
    })) };
  }

  const errors = [];
  const entityIds = new Set();
  const evidenceIds = new Set();
  const relationshipIds = new Set();

  for (const entity of graph.entities) {
    if (entityIds.has(entity.entityId)) errors.push({ code: 'DUPLICATE_ENTITY_ID', id: entity.entityId });
    entityIds.add(entity.entityId);
  }
  for (const evidence of graph.evidence) {
    if (evidenceIds.has(evidence.evidenceId)) errors.push({ code: 'DUPLICATE_EVIDENCE_ID', id: evidence.evidenceId });
    evidenceIds.add(evidence.evidenceId);
  }
  for (const relationship of graph.relationships) {
    if (relationshipIds.has(relationship.relationshipId)) errors.push({ code: 'DUPLICATE_RELATIONSHIP_ID', id: relationship.relationshipId });
    relationshipIds.add(relationship.relationshipId);
    if (!entityIds.has(relationship.subjectId) && !graph.entities.some((item) => item.entityId === relationship.subjectId)) {
      errors.push({ code: 'UNKNOWN_SUBJECT_ENTITY', id: relationship.subjectId });
    }
    if (!entityIds.has(relationship.objectId) && !graph.entities.some((item) => item.entityId === relationship.objectId)) {
      errors.push({ code: 'UNKNOWN_OBJECT_ENTITY', id: relationship.objectId });
    }
    for (const evidenceId of relationship.evidenceIds) {
      if (!evidenceIds.has(evidenceId) && !graph.evidence.some((item) => item.evidenceId === evidenceId)) {
        errors.push({ code: 'UNKNOWN_EVIDENCE_REFERENCE', id: evidenceId, relationshipId: relationship.relationshipId });
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
