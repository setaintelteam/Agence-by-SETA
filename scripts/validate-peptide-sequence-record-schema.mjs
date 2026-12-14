import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const schema = JSON.parse(readFileSync(new URL('../schemas/vitalistics/peptide-sequence-record.schema.json', import.meta.url), 'utf8'));
const registry = JSON.parse(readFileSync(new URL('../examples/vitalistics/peptide-reference-registry.json', import.meta.url), 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: 'full' });
const validateRecord = ajv.compile(schema);

if (registry.registryId !== 'SETA-PEPTIDE-REFERENCE-REGISTRY-001' ||
    registry.schemaVersion !== '1.0.0' ||
    !Array.isArray(registry.records) ||
    !['empty', 'populated'].includes(registry.status)) {
  console.error('FAIL: peptide reference registry envelope is invalid.');
  process.exitCode = 1;
} else {
  let failures = 0;
  for (const [index, record] of registry.records.entries()) {
    if (!validateRecord(record)) {
      failures += 1;
      console.error(`FAIL: registry record ${index}`, validateRecord.errors);
    }
  }
  if (registry.status === 'empty' && registry.records.length !== 0) {
    failures += 1;
    console.error('FAIL: empty registry status requires zero records.');
  }
  if (registry.status === 'populated' && registry.records.length === 0) {
    failures += 1;
    console.error('FAIL: populated registry status requires at least one record.');
  }
  if (failures > 0) {
    console.error(`${failures} peptide registry validation case(s) failed.`);
    process.exitCode = 1;
  } else {
    console.log(`PASS: peptide reference registry envelope and ${registry.records.length} record(s).`);
  }
}
