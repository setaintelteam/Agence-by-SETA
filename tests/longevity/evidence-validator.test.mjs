import test from "node:test";
import assert from "node:assert/strict";
import { validateParameterRecord, validateRegistry } from "../../src/longevity/evidence-validator.mjs";

function record(overrides = {}) {
  return {
    recordId:"SYN-TEST-001", parameterName:"toy-transition-rate", valueClass:"synthetic_test_only",
    status:"screened", definition:"Synthetic fixture only.", value:0.25, unit:"arbitrary",
    targetContext:{species:"synthetic",population:"test fixture",tissueOrSystem:"toy compartment",ageRange:"not applicable",endpoint:"software transition"},
    source:{sourceType:"other",title:"Synthetic fixture",creator:"test suite",publicationDate:null,persistentIdentifier:null,url:null,accessDate:null,licenseOrTerms:"test-only"},
    extraction:{method:"hand-authored fixture",locationInSource:null,extractor:"test suite",extractionDate:null,transformation:"none"},
    uncertainty:{kind:"not_applicable",lower:null,upper:null,confidenceOrCredibleLevel:null,notes:"Synthetic test fixture."},
    biasAndLimitations:["Not biological evidence."], conflictsOfInterest:null,
    review:{reviewer:null,reviewDate:null,independentReview:false,decision:"not_reviewed",notes:"Test-only."},
    ...overrides
  };
}

test("accepts a complete synthetic test-only record without calibration eligibility",()=>{
  const r=validateParameterRecord(record());
  assert.equal(r.valid,true); assert.equal(r.calibrationEligible,false);
});
test("rejects synthetic record when calibration is requested",()=>{
  const r=validateParameterRecord(record(),{forCalibration:true});
  assert.equal(r.valid,false); assert.ok(r.errors.some(e=>e.code==="SYNTHETIC_CALIBRATION_FORBIDDEN"));
});
test("rejects empirical records missing persistent source identifier and URL",()=>{
  const x=record({valueClass:"empirical",status:"reviewed",source:{...record().source,sourceType:"peer_reviewed_article"}});
  const r=validateParameterRecord(x);
  assert.ok(r.errors.some(e=>e.code==="SOURCE_IDENTIFIER_MISSING"));
});
test("rejects incomplete uncertainty and required provenance fields",()=>{
  const x=record({uncertainty:{kind:"range",lower:4,upper:2}});
  const r=validateParameterRecord(x);
  assert.ok(r.errors.some(e=>e.code==="REQUIRED_FIELD_MISSING"));
  assert.ok(r.errors.some(e=>e.code==="UNCERTAINTY_BOUNDS_INVALID"));
});
test("fails closed on species, tissue, age and endpoint mismatch",()=>{
  const r=validateParameterRecord(record(),{targetContext:{species:"human",tissueOrSystem:"blood",ageRange:"40-60",endpoint:"all-cause mortality"}});
  assert.equal(r.errors.filter(e=>e.code==="TARGET_CONTEXT_MISMATCH").length,4);
});
test("rejects calibration acceptance without independent review metadata",()=>{
  const x=record({valueClass:"empirical",status:"validated",review:{reviewer:null,reviewDate:null,independentReview:false,decision:"accepted_for_calibration",notes:"fixture"}});
  const r=validateParameterRecord(x,{forCalibration:true});
  assert.ok(r.errors.some(e=>e.code==="CALIBRATION_REVIEW_INCOMPLETE"));
});
test("registry report is deterministic and catches duplicate identifiers",()=>{
  const registry={registryId:"fixture",records:[record(),record()]};
  const a=validateRegistry(registry), b=validateRegistry(registry);
  assert.deepEqual(a,b); assert.ok(a.errors.some(e=>e.code==="DUPLICATE_RECORD_ID"));
});
