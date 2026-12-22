import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSequence, parseFasta, validateSequence } from '../../src/peptide-intelligence/sequence.mjs';

test('validates canonical amino-acid sequence and normalizes whitespace/case', () => {
  const result = validateSequence(' acdE\nfg ');
  assert.equal(result.valid, true);
  assert.equal(result.sequence, 'ACDEFG');
  assert.equal(result.length, 6);
});

test('rejects empty and non-string sequences', () => {
  assert.equal(validateSequence('   ').errors[0].code, 'SEQUENCE_EMPTY');
  assert.equal(validateSequence(null).errors[0].code, 'SEQUENCE_NOT_STRING');
});

test('rejects unsupported symbols and ambiguous residues by default', () => {
  assert.equal(validateSequence('ACD*').errors[0].code, 'INVALID_RESIDUE');
  assert.equal(validateSequence('ACDX').errors[0].code, 'INVALID_RESIDUE');
  assert.equal(validateSequence('ACDX', { allowAmbiguous: true }).valid, true);
  assert.equal(analyzeSequence('ACDX', { allowAmbiguous: true }).errors[0].code, 'AMBIGUOUS_DESCRIPTOR_UNSUPPORTED');
});

test('enforces configured maximum length', () => {
  assert.equal(validateSequence('A'.repeat(11), { maxLength: 10 }).errors[0].code, 'SEQUENCE_TOO_LONG');
});

test('calculates composition and monoisotopic mass for a single alanine', () => {
  const result = analyzeSequence('A');
  assert.equal(result.valid, true);
  assert.equal(result.composition.A, 1);
  assert.equal(result.descriptors.monoisotopicMassDa, 89.047679);
  assert.equal(result.provenance.evidenceClass, 'computed-descriptor');
});

test('produces reproducible hashes for identical inputs', () => {
  const first = analyzeSequence('ACDEFG');
  const second = analyzeSequence('acdefg');
  assert.equal(first.provenance.inputHashSha256, second.provenance.inputHashSha256);
});

test('rejects invalid pH', () => {
  assert.equal(analyzeSequence('ACD', { pH: 15 }).errors[0].code, 'INVALID_PH');
});

test('parses multi-record FASTA', () => {
  const result = parseFasta('>fixture-one synthetic\nACD\nEFG\n>fixture-two\nHIK');
  assert.equal(result.valid, true);
  assert.equal(result.records.length, 2);
  assert.equal(result.records[0].sequence, 'ACDEFG');
  assert.equal(result.records[1].id, 'fixture-two');
});

test('reports FASTA data before a header and duplicate IDs', () => {
  const beforeHeader = parseFasta('ACD\n>ok\nACD');
  assert.equal(beforeHeader.errors[0].code, 'FASTA_HEADER_MISSING');
  const duplicates = parseFasta('>same\nACD\n>same\nEFG');
  assert.equal(duplicates.errors[0].code, 'FASTA_DUPLICATE_ID');
});


test('bounds FASTA input by UTF-8 byte length', () => {
  const result = parseFasta('>one\\nACDE', { maxInputBytes: 5 });
  assert.equal(result.valid, false);
  assert.equal(result.errors[0].code, 'FASTA_INPUT_TOO_LARGE');
  assert.equal(result.records.length, 0);
});

test('bounds FASTA record count before constructing records', () => {
  const result = parseFasta('>one\\nACD\\n>two\\nEFG', { maxRecords: 1 });
  assert.equal(result.valid, false);
  assert.equal(result.errors[0].code, 'FASTA_TOO_MANY_RECORDS');
  assert.equal(result.records.length, 0);
});

test('rejects invalid FASTA resource limits', () => {
  assert.equal(parseFasta('>one\\nACD', { maxInputBytes: 0 }).errors[0].code, 'INVALID_MAX_INPUT_BYTES');
  assert.equal(parseFasta('>one\\nACD', { maxRecords: 0 }).errors[0].code, 'INVALID_MAX_RECORDS');
});
