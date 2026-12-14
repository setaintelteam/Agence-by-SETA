import { readFileSync } from 'node:fs';
import { validateCancerEvidenceGraph } from '../src/cancer-evidence-graph/validate.mjs';

const graph = JSON.parse(readFileSync(new URL('../examples/vitalistics/cancer-biology-evidence-graph-001.json', import.meta.url), 'utf8'));
const result = validateCancerEvidenceGraph(graph);
if (!result.valid) {
  console.error('FAIL: cancer biology evidence graph validation', result.errors);
  process.exitCode = 1;
} else {
  console.log(`PASS: cancer biology evidence graph envelope; ${graph.entities.length} entities, ${graph.relationships.length} relationships, ${graph.evidence.length} evidence records.`);
}
