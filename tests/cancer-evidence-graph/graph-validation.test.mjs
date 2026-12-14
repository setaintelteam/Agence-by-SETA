import test from 'node:test';
import assert from 'node:assert/strict';
import { validateCancerEvidenceGraph } from '../../src/cancer-evidence-graph/validate.mjs';

const base = {
  graphId: 'SYNTHETIC-TEST-GRAPH',
  schemaVersion: '1.0.0',
  status: 'populated',
  entities: [
    { entityId: 'SYNTH-GENE-A', entityType: 'gene', label: 'Synthetic Gene A', organism: 'synthetic-organism', identifiers: [], attributes: { fixture: 'true' } },
    { entityId: 'SYNTH-CANCER-A', entityType: 'cancer-context', label: 'Synthetic Cancer Context A', organism: 'synthetic-organism', identifiers: [], attributes: { fixture: 'true' } }
  ],
  relationships: [
    { relationshipId: 'SYNTH-REL-001', subjectId: 'SYNTH-GENE-A', predicate: 'associated-with', objectId: 'SYNTH-CANCER-A', evidenceIds: ['SYNTH-EVIDENCE-001'], claim: 'Synthetic relationship for graph-integrity testing only.' }
  ],
  evidence: [
    { evidenceId: 'SYNTH-EVIDENCE-001', evidenceClass: 'synthetic-fixture', sourceType: 'synthetic-fixture', sourceIdentifier: 'test-fixture-001', license: 'CC0-1.0', modelSystem: 'unknown', limitations: ['Not a biological observation.'], synthetic: true }
  ],
  provenance: { datasetClass: 'synthetic-fixture', reviewStatus: 'unreviewed', createdAt: '2026-12-14T00:00:00Z' },
  limitations: ['Synthetic test data only.']
};

test('accepts an explicitly synthetic evidence graph', () => {
  assert.equal(validateCancerEvidenceGraph(base).valid, true);
});

test('accepts the intentionally empty initial registry', () => {
  const empty = { ...base, status: 'empty', entities: [], relationships: [], evidence: [] };
  assert.equal(validateCancerEvidenceGraph(empty).valid, true);
});

test('rejects an empty graph that contains records', () => {
  const invalid = { ...base, status: 'empty' };
  assert.equal(validateCancerEvidenceGraph(invalid).valid, false);
});

test('rejects a populated graph with no entities', () => {
  const invalid = { ...base, entities: [] };
  assert.equal(validateCancerEvidenceGraph(invalid).valid, false);
});

test('rejects unsupported evidence classes', () => {
  const invalid = { ...base, evidence: [{ ...base.evidence[0], evidenceClass: 'clinically-proven' }] };
  assert.equal(validateCancerEvidenceGraph(invalid).valid, false);
});

test('rejects synthetic evidence not marked synthetic', () => {
  const invalid = { ...base, evidence: [{ ...base.evidence[0], synthetic: false }] };
  assert.equal(validateCancerEvidenceGraph(invalid).valid, false);
});

test('rejects experimental evidence without assay and organism context', () => {
  const invalid = { ...base, evidence: [{ ...base.evidence[0], evidenceClass: 'experimental-measurement', sourceType: 'publication', synthetic: false }] };
  assert.equal(validateCancerEvidenceGraph(invalid).valid, false);
});

test('rejects duplicate entity identifiers', () => {
  const invalid = { ...base, entities: [...base.entities, { ...base.entities[0] }] };
  const result = validateCancerEvidenceGraph(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.code === 'DUPLICATE_ENTITY_ID'));
});

test('rejects relationships with unknown entity references', () => {
  const invalid = { ...base, relationships: [{ ...base.relationships[0], subjectId: 'MISSING-ENTITY' }] };
  const result = validateCancerEvidenceGraph(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.code === 'UNKNOWN_SUBJECT_ENTITY'));
});

test('rejects relationships with unknown evidence references', () => {
  const invalid = { ...base, relationships: [{ ...base.relationships[0], evidenceIds: ['MISSING-EVIDENCE'] }] };
  const result = validateCancerEvidenceGraph(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.code === 'UNKNOWN_EVIDENCE_REFERENCE'));
});

test('rejects duplicate relationship identifiers', () => {
  const invalid = { ...base, relationships: [...base.relationships, { ...base.relationships[0] }] };
  const result = validateCancerEvidenceGraph(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.code === 'DUPLICATE_RELATIONSHIP_ID'));
});

test('rejects public database evidence without retrieval provenance', () => {
  const invalid = { ...base, evidence: [{ ...base.evidence[0], sourceType: 'public-database', evidenceClass: 'curated-annotation', synthetic: false }] };
  assert.equal(validateCancerEvidenceGraph(invalid).valid, false);
});
