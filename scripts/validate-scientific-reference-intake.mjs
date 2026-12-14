import { readFileSync } from 'node:fs';
import { validateScientificReferenceIntake } from '../src/scientific-reference-intake/validate.mjs';
const path=process.argv[2] ?? 'examples/vitalistics/scientific-reference-intake-001.json';
const registry=JSON.parse(readFileSync(path,'utf8'));
const result=validateScientificReferenceIntake(registry);
if(!result.valid){console.error(JSON.stringify(result,null,2));process.exitCode=1;}
else console.log(`Scientific reference intake valid: ${registry.records.length} records; ${result.importableRecordIds.length} reviewed and approved.`);
