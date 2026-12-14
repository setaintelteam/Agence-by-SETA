import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const schema = JSON.parse(readFileSync(new URL('../../schemas/vitalistics/peptide-sequence-record.schema.json', import.meta.url), 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: 'full' });
const validateSchema = ajv.compile(schema);

export function validatePeptideRecord(record) {
  if (!validateSchema(record)) {
    return { valid: false, errors: validateSchema.errors ?? [] };
  }
  if (record.length !== record.sequence.length) {
    return { valid: false, errors: [{ code: 'SEQUENCE_LENGTH_MISMATCH', message: 'Declared length must equal the canonical sequence length.' }] };
  }
  const expectedHash = createHash('sha256').update(record.sequence).digest('hex');
  if (record.sequenceHashSha256 !== expectedHash) {
    return { valid: false, errors: [{ code: 'SEQUENCE_HASH_MISMATCH', message: 'Sequence SHA-256 does not match the canonical sequence.' }] };
  }
  return { valid: true, errors: [] };
}
