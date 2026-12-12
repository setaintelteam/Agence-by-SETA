const REQUIRED = ["recordId","parameterName","valueClass","status","definition","unit","targetContext","source","extraction","uncertainty","review"];
const CONTEXT_KEYS = ["species","tissueOrSystem","ageRange","endpoint"];
const SOURCE_KEYS = ["sourceType","title","creator","publicationDate","persistentIdentifier","url","accessDate","licenseOrTerms"];
const EXTRACTION_KEYS = ["method","locationInSource","extractor","extractionDate","transformation"];
const UNCERTAINTY_KEYS = ["kind","lower","upper","confidenceOrCredibleLevel","notes"];
const REVIEW_KEYS = ["reviewer","reviewDate","independentReview","decision","notes"];
const VALUE_CLASSES = new Set(["empirical","synthetic_test_only","assumption","derived"]);

function add(errors, code, path, message) { errors.push({ code, path, message }); }
function hasText(v) { return typeof v === "string" && v.trim().length > 0; }
function requiredKeys(obj, keys, path, errors) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) { add(errors,"OBJECT_REQUIRED",path,"Expected an object."); return; }
  for (const key of keys) if (!(key in obj)) add(errors,"REQUIRED_FIELD_MISSING",path+"."+key,"Required field is missing.");
}
function normalize(v) { return typeof v === "string" ? v.trim().toLocaleLowerCase("en-US") : v; }

export function validateParameterRecord(record, options = {}) {
  const errors = [], warnings = [];
  requiredKeys(record, REQUIRED, "record", errors);
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    return { valid:false, errors, warnings, calibrationEligible:false };
  }
  if (!VALUE_CLASSES.has(record.valueClass)) add(errors,"UNKNOWN_VALUE_CLASS","record.valueClass","Unsupported value class.");
  requiredKeys(record.targetContext, CONTEXT_KEYS, "record.targetContext", errors);
  requiredKeys(record.source, SOURCE_KEYS, "record.source", errors);
  requiredKeys(record.extraction, EXTRACTION_KEYS, "record.extraction", errors);
  requiredKeys(record.uncertainty, UNCERTAINTY_KEYS, "record.uncertainty", errors);
  requiredKeys(record.review, REVIEW_KEYS, "record.review", errors);

  if (record.valueClass === "synthetic_test_only") {
    if (options.forCalibration === true || record.review?.decision === "accepted_for_calibration")
      add(errors,"SYNTHETIC_CALIBRATION_FORBIDDEN","record.valueClass","Synthetic test-only records cannot be used for empirical calibration.");
    if (record.status === "validated") add(errors,"SYNTHETIC_VALIDATION_FORBIDDEN","record.status","Synthetic test-only records cannot be marked validated.");
  }
  if (record.valueClass === "empirical") {
    if (record.source?.sourceType === "other") add(errors,"EMPIRICAL_SOURCE_TYPE_INVALID","record.source.sourceType","Empirical records require a specific recognized source type.");
    if (!hasText(record.source?.persistentIdentifier) && !hasText(record.source?.url))
      add(errors,"SOURCE_IDENTIFIER_MISSING","record.source","Empirical records require a persistent identifier or source URL.");
    if (!hasText(record.extraction?.locationInSource))
      add(errors,"EXTRACTION_LOCATION_MISSING","record.extraction.locationInSource","Empirical extraction must identify its location in the source.");
    if (record.uncertainty?.kind === "not_reported" && !hasText(record.uncertainty?.notes))
      add(errors,"UNCERTAINTY_EXPLANATION_MISSING","record.uncertainty.notes","Explain that uncertainty was not reported and why.");
  }
  if (record.uncertainty && record.uncertainty.kind !== "not_reported" && record.uncertainty.kind !== "not_applicable") {
    const lo=record.uncertainty.lower, hi=record.uncertainty.upper;
    if (typeof lo === "number" && typeof hi === "number" && lo > hi)
      add(errors,"UNCERTAINTY_BOUNDS_INVALID","record.uncertainty","Lower uncertainty bound exceeds upper bound.");
  }
  if (record.review?.decision === "accepted_for_calibration" && (record.review.independentReview !== true || !hasText(record.review.reviewer) || !hasText(record.review.reviewDate)))
    add(errors,"CALIBRATION_REVIEW_INCOMPLETE","record.review","Calibration acceptance requires a named reviewer, review date, and independent review.");
  if (options.targetContext) {
    for (const key of CONTEXT_KEYS) {
      const expected=options.targetContext[key], actual=record.targetContext?.[key];
      if (expected === undefined) continue;
      if (actual === null || actual === undefined || normalize(actual) !== normalize(expected))
        add(errors,"TARGET_CONTEXT_MISMATCH","record.targetContext."+key,"Record context does not exactly match the requested model target; unknown context fails closed.");
    }
  }
  if (record.valueClass === "assumption" || record.valueClass === "derived")
    warnings.push({code:"NON_EMPIRICAL_INPUT",path:"record.valueClass",message:"This record is not direct empirical evidence; preserve its class in every downstream result."});
  if (record.valueClass === "synthetic_test_only")
    warnings.push({code:"SYNTHETIC_ONLY",path:"record.valueClass",message:"Use only for software tests and demonstrations, never biological calibration or prediction."});

  const calibrationEligible = errors.length === 0 && record.valueClass === "empirical" &&
    record.status === "validated" && record.review?.decision === "accepted_for_calibration" &&
    record.review?.independentReview === true && options.forCalibration === true;
  return { valid:errors.length===0, errors, warnings, calibrationEligible };
}

export function validateRegistry(registry, options = {}) {
  const errors=[], warnings=[], recordReports=[];
  if (!registry || typeof registry !== "object" || !Array.isArray(registry.records)) {
    add(errors,"REGISTRY_RECORDS_REQUIRED","registry.records","Registry must contain a records array.");
    return { valid:false, registryId:registry?.registryId ?? null, recordCount:0, errors, warnings, recordReports };
  }
  const seen = new Set();
  for (let i=0;i<registry.records.length;i++) {
    const record=registry.records[i];
    const report=validateParameterRecord(record,options);
    if (record?.recordId && seen.has(record.recordId))
      add(errors,"DUPLICATE_RECORD_ID","registry.records["+i+"].recordId","Record identifiers must be unique.");
    if (record?.recordId) seen.add(record.recordId);
    recordReports.push({recordId:record?.recordId ?? null,...report});
    for (const e of report.errors) errors.push({...e,recordId:record?.recordId ?? null});
    for (const w of report.warnings) warnings.push({...w,recordId:record?.recordId ?? null});
  }
  return { valid:errors.length===0, registryId:registry.registryId ?? null, recordCount:registry.records.length, errors, warnings, recordReports };
}
