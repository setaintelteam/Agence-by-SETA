import { readFileSync } from 'node:fs';
import { validatePeptideRecord } from '../src/peptide-intelligence/records.mjs';

const registry = JSON.parse(readFileSync(new URL('../examples/vitalistics/peptide-reference-registry.json', import.meta.url), 'utf8'));

if (registry.registryId !== 'SETA-PEPTIDE-REFERENCE-REGISTRY-001' ||
    registry.schemaVersion !== '1.0.0' ||
    !Array.isArray(registry.records) ||
    !['empty', 'populated'].includes(registry.status)) {
  console.error('FAIL: peptide reference registry envelope is invalid.');
  process.exitCode = 1;
} else {
  let failures = 0;
  const ids = new Set();
  const hashes = new Set();
  for (const [index, record] of registry.records.entries()) {
    const result = validatePeptideRecord(record);
    if (!result.valid) {
      failures += 1;
      console.error(`FAIL: registry record ${index}`, result.errors);
    }
    if (ids.has(record.recordId)) {
      failures += 1;
      console.error(`FAIL: duplicate peptide record ID at index ${index}`);
    }
    if (hashes.has(record.sequenceHashSha256)) {
      failures += 1;
      console.error(`FAIL: duplicate peptide sequence hash at index ${index}`);
    }
    ids.add(record.recordId);
    hashes.add(record.sequenceHashSha256);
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
