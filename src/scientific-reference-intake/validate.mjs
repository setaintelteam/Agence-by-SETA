import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
const schema = JSON.parse(readFileSync(new URL('../../schemas/vitalistics/scientific-reference-intake.schema.json', import.meta.url), 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: 'full' });
const validateSchema = ajv.compile(schema);
export function validateScientificReferenceIntake(registry) {
 if (!validateSchema(registry)) return { valid:false, errors:(validateSchema.errors ?? []).map(e=>({code:'SCHEMA_VALIDATION_FAILED',path:e.instancePath,message:e.message ?? 'Schema validation failed.'})), importableRecordIds:[] };
 const errors=[], ids=new Set();
 for (const r of registry.records) {
  if (ids.has(r.recordId)) errors.push({code:'DUPLICATE_RECORD_ID',id:r.recordId});
  if (!registry.policy.permittedSourceFamilies.includes(r.sourceFamily)) errors.push({code:'SOURCE_FAMILY_NOT_PERMITTED',id:r.recordId,sourceFamily:r.sourceFamily});
  ids.add(r.recordId);
  if (r.reviewStatus==='reviewed' && (r.review.decision!=='accept' || !r.review.reviewer.trim() || !r.review.reviewedAt)) errors.push({code:'REVIEWED_RECORD_LACKS_ACCEPTANCE',id:r.recordId});
  if (r.reviewStatus!=='reviewed' && r.intendedUse!=='not-approved') errors.push({code:'UNREVIEWED_RECORD_HAS_APPROVED_USE',id:r.recordId});
  if (r.reviewStatus==='rejected' && r.review.decision!=='reject') errors.push({code:'REJECTED_RECORD_DECISION_MISMATCH',id:r.recordId});
  if (r.reviewStatus==='superseded' && (r.review.decision!=='supersede' || !r.supersedesRecordId)) errors.push({code:'SUPERSEDED_RECORD_MISSING_LINK',id:r.recordId});
 }
 const valid=errors.length===0;
 return {valid,errors,importableRecordIds:valid?registry.records.filter(r=>r.reviewStatus==='reviewed'&&r.review.decision==='accept'&&r.intendedUse!=='not-approved').map(r=>r.recordId):[]};
}
