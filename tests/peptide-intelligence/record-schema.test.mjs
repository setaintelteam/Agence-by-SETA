import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { validatePeptideRecord } from '../../src/peptide-intelligence/records.mjs';

const sequence = 'ACDEFG';
const validRecord = {
  recordId: 'SYNTHETIC-PEPTIDE-FIXTURE-001',
  sequence,
  alphabet: 'canonical-protein',
  length: sequence.length,
  source: {
    sourceType: 'synthetic-fixture',
    identifier: 'test-fixture-001',
    license: 'CC0-1.0'
  },
  evidenceClass: 'synthetic-fixture',
  sequenceHashSha256: createHash('sha256').update(sequence).digest('hex')
};

test('accepts a clearly labeled synthetic sequence fixture', () => {
  assert.equal(validatePeptideRecord(validRecord).valid, true);
});

test('rejects a sequence with unsupported symbols', () => {
  assert.equal(validatePeptideRecord({ ...validRecord, sequence: 'ACD*FG' }).valid, false);
});

test('rejects a declared length that differs from sequence length', () => {
  const result = validatePeptideRecord({ ...validRecord, length: 5 });
  assert.equal(result.valid, false);
  assert.equal(result.errors[0].code, 'SEQUENCE_LENGTH_MISMATCH');
});

test('requires source license and identifier', () => {
  const { license, ...source } = validRecord.source;
  assert.equal(validatePeptideRecord({ ...validRecord, source }).valid, false);
});

test('requires public database accession and retrieval provenance', () => {
  const record = {
    ...validRecord,
    source: {
      sourceType: 'public-database',
      identifier: 'record-001',
      license: 'CC-BY-4.0'
    },
    evidenceClass: 'reference-sequence'
  };
  assert.equal(validatePeptideRecord(record).valid, false);
});

test('accepts public reference only with explicit provenance fields', () => {
  const record = {
    ...validRecord,
    source: {
      sourceType: 'public-database',
      identifier: 'record-001',
      database: 'Example Reference Database',
      accession: 'EXAMPLE0001',
      organism: 'Example species',
      sourceUrl: 'https://example.org/records/EXAMPLE0001',
      retrievedAt: '2026-12-14T00:00:00Z',
      license: 'CC-BY-4.0'
    },
    evidenceClass: 'reference-sequence'
  };
  assert.equal(validatePeptideRecord(record).valid, true);
});

test('rejects unknown fields and malformed hashes', () => {
  assert.equal(validatePeptideRecord({ ...validRecord, unreviewedClaim: true }).valid, false);
  assert.equal(validatePeptideRecord({ ...validRecord, sequenceHashSha256: 'not-a-hash' }).valid, false);
});

test('rejects a well-formed but incorrect sequence hash', () => {
  const result = validatePeptideRecord({ ...validRecord, sequenceHashSha256: 'b'.repeat(64) });
  assert.equal(result.valid, false);
  assert.equal(result.errors[0].code, 'SEQUENCE_HASH_MISMATCH');
});

test('requires an ISO date-time for retrieval timestamp', () => {
  const record = {
    ...validRecord,
    source: { ...validRecord.source, retrievedAt: 'yesterday' }
  };
  assert.equal(validatePeptideRecord(record).valid, false);
});
