import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const schema = JSON.parse(readFileSync(new URL('../../schemas/vitalistics/peptide-sequence-record.schema.json', import.meta.url), 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: 'full' });
const validate = ajv.compile(schema);
const validRecord = {
  recordId: 'SYNTHETIC-PEPTIDE-FIXTURE-001',
  sequence: 'ACDEFG',
  alphabet: 'canonical-protein',
  length: 6,
  source: {
    sourceType: 'synthetic-fixture',
    identifier: 'test-fixture-001',
    license: 'CC0-1.0'
  },
  evidenceClass: 'synthetic-fixture',
  sequenceHashSha256: 'a'.repeat(64)
};

test('accepts a clearly labeled synthetic sequence fixture', () => {
  assert.equal(validate(validRecord), true, JSON.stringify(validate.errors));
});

test('rejects a sequence with unsupported symbols', () => {
  assert.equal(validate({ ...validRecord, sequence: 'ACD*FG' }), false);
});

test('rejects an invalid declared length', () => {
  assert.equal(validate({ ...validRecord, length: 0 }), false);
});

test('requires source license and identifier', () => {
  const { license, ...source } = validRecord.source;
  assert.equal(validate({ ...validRecord, source }), false);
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
  assert.equal(validate(record), false);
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
  assert.equal(validate(record), true, JSON.stringify(validate.errors));
});

test('rejects unknown fields and malformed hashes', () => {
  assert.equal(validate({ ...validRecord, unreviewedClaim: true }), false);
  assert.equal(validate({ ...validRecord, sequenceHashSha256: 'not-a-hash' }), false);
});

test('requires an ISO date-time for retrieval timestamp', () => {
  const record = {
    ...validRecord,
    source: { ...validRecord.source, retrievedAt: 'yesterday' }
  };
  assert.equal(validate(record), false);
});
