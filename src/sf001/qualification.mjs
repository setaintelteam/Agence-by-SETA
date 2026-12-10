export const SF001_QUALIFICATION_CASES = Object.freeze([
  ["SFQ-001", "write-read-round-trip", "Exact semantic equality and matching integrity digest."],
  ["SFQ-002", "process-restart", "Every acknowledged record remains readable after a process restart."],
  ["SFQ-003", "concurrent-writes", "No committed record is lost or duplicated under concurrent writers."],
  ["SFQ-004", "atomic-transaction", "Injected failure leaves no partial transaction where atomicity is promised."],
  ["SFQ-005", "ordering", "Ledger sequence is contiguous and deterministic under the declared ordering rule."],
  ["SFQ-006", "backup-restore", "Restored dataset validates against record counts and integrity digests."],
  ["SFQ-007", "interrupted-write", "Interrupted operation leaves a valid state and a detectable outcome."],
  ["SFQ-008", "idempotent-replay", "Replaying the same idempotency key and payload creates no additional effect."],
  ["SFQ-009", "access-control", "Cross-tenant and unauthorized reads/writes are denied."],
  ["SFQ-010", "retention-deletion", "Retention and deletion rules are applied and leave required audit evidence."],
  ["SFQ-011", "export-import", "Export/import preserves the declared data fidelity and integrity."],
  ["SFQ-012", "capacity-limits", "Capacity limits and overload behavior are measured and reported."]
].map(([test_id, name, pass_condition]) => Object.freeze({ test_id, name, pass_condition })));

export const REQUIRED_REPORT_FIELDS = Object.freeze(["backend_name", "backend_version", "configuration_reference", "test_environment", "dataset_reference", "started_at", "completed_at", "operator_reference", "evidence"]);
const OUTCOMES = new Set(["NOT_RUN", "PASS", "FAIL", "BLOCKED"]);

export function createQualificationReport(metadata, results = []) {
  const missing = REQUIRED_REPORT_FIELDS.filter(field => metadata?.[field] === undefined || metadata[field] === null || metadata[field] === "");
  if (missing.length) return { valid: false, errors: missing.map(field => "Missing report field: " + field) };
  if (!Array.isArray(results)) return { valid: false, errors: ["Results must be an array."] };
  const knownIds = new Set(SF001_QUALIFICATION_CASES.map(item => item.test_id));
  const seen = new Set();
  for (const result of results) {
    if (!knownIds.has(result?.test_id)) return { valid: false, errors: ["Unknown qualification test ID."] };
    if (seen.has(result.test_id)) return { valid: false, errors: ["Duplicate qualification result: " + result.test_id] };
    seen.add(result.test_id);
    if (!OUTCOMES.has(result.outcome)) return { valid: false, errors: ["Invalid outcome for " + result.test_id + "."] };
    if (result.outcome === "PASS" && (!result.evidence_ref || !result.observed_result)) return { valid: false, errors: ["PASS requires evidence_ref and observed_result: " + result.test_id] };
  }
  const normalized = SF001_QUALIFICATION_CASES.map(testCase => {
    const result = results.find(item => item.test_id === testCase.test_id);
    return { ...testCase, outcome: result?.outcome ?? "NOT_RUN", observed_result: result?.observed_result ?? null, evidence_ref: result?.evidence_ref ?? null, notes: result?.notes ?? null };
  });
  const counts = Object.fromEntries([...OUTCOMES].map(outcome => [outcome, normalized.filter(item => item.outcome === outcome).length]));
  const qualification_outcome = counts.FAIL > 0 ? "FAIL" : counts.BLOCKED > 0 || counts.NOT_RUN > 0 ? "NOT_TESTED" : counts.PASS === SF001_QUALIFICATION_CASES.length ? "PASS" : "NOT_TESTED";
  return { valid: true, report: { contract: "SF-001-PERSISTENCE-QUALIFICATION-001", metadata, qualification_outcome, counts, results: normalized, limitations: qualification_outcome === "PASS" ? [] : ["A complete PASS requires evidence for all 12 tests, including recovery and tenant-isolation evidence."] } };
}