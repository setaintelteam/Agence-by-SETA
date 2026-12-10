import test from "node:test";
import assert from "node:assert/strict";
import { SF001_QUALIFICATION_CASES, REQUIRED_REPORT_FIELDS, createQualificationReport } from "../../src/sf001/qualification.mjs";
const metadata = Object.fromEntries(REQUIRED_REPORT_FIELDS.map(field => [field, "test-" + field]));
test("qualification plan contains all twelve stable SFQ identifiers", () => {
  assert.equal(SF001_QUALIFICATION_CASES.length, 12);
  assert.deepEqual(SF001_QUALIFICATION_CASES.map(item => item.test_id), Array.from({ length: 12 }, (_, index) => "SFQ-" + String(index + 1).padStart(3, "0")));
});
test("unexecuted tests remain NOT_RUN and do not claim durability", () => {
  const result = createQualificationReport(metadata);
  assert.equal(result.valid, true);
  assert.equal(result.report.qualification_outcome, "NOT_TESTED");
  assert.equal(result.report.counts.NOT_RUN, 12);
});
test("PASS requires an observed result and evidence reference", () => {
  const result = createQualificationReport(metadata, [{ test_id: "SFQ-001", outcome: "PASS" }]);
  assert.equal(result.valid, false);
  assert.match(result.errors[0], /PASS requires evidence_ref and observed_result/);
});
test("partial evidence cannot qualify the backend", () => {
  const result = createQualificationReport(metadata, [{ test_id: "SFQ-001", outcome: "PASS", observed_result: "equal", evidence_ref: "artifact://sfq-001" }]);
  assert.equal(result.valid, true);
  assert.equal(result.report.qualification_outcome, "NOT_TESTED");
  assert.equal(result.report.counts.PASS, 1);
  assert.equal(result.report.counts.NOT_RUN, 11);
});
test("complete PASS requires all twelve evidence-backed results", () => {
  const results = SF001_QUALIFICATION_CASES.map(item => ({ test_id: item.test_id, outcome: "PASS", observed_result: "pass condition observed", evidence_ref: "artifact://" + item.test_id.toLowerCase() }));
  const result = createQualificationReport(metadata, results);
  assert.equal(result.valid, true);
  assert.equal(result.report.qualification_outcome, "PASS");
  assert.equal(result.report.counts.PASS, 12);
});
test("FAIL takes precedence over other passing results", () => {
  const results = SF001_QUALIFICATION_CASES.map(item => ({ test_id: item.test_id, outcome: "PASS", observed_result: "pass condition observed", evidence_ref: "artifact://" + item.test_id.toLowerCase() }));
  results[4] = { test_id: "SFQ-005", outcome: "FAIL", observed_result: "sequence gap", evidence_ref: "artifact://failure" };
  const result = createQualificationReport(metadata, results);
  assert.equal(result.report.qualification_outcome, "FAIL");
});
test("report requires backend provenance metadata", () => {
  const result = createQualificationReport({ backend_name: "unselected" });
  assert.equal(result.valid, false);
  assert.ok(result.errors.length > 1);
});
test("report rejects unknown and duplicate test identifiers", () => {
  assert.equal(createQualificationReport(metadata, [{ test_id: "SFQ-999", outcome: "BLOCKED" }]).valid, false);
  assert.equal(createQualificationReport(metadata, [{ test_id: "SFQ-001", outcome: "NOT_RUN" }, { test_id: "SFQ-001", outcome: "NOT_RUN" }]).valid, false);
});