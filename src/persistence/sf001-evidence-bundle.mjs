import { createHash } from "node:crypto";

const FORMAT = "SF-001-EVIDENCE-BUNDLE-001";
const VERSION = 1;
const AUDITOR_VERSION = "SF-001-RECOVERY-AUDIT-CONTINUITY-001";
const RECOVERY_FORMAT = "SF-001-RECOVERY-AUTHORITY-001";
const TRUST_FORMAT = "SF-001-TRUST-AUTHORITY-001";
const FINDING_STATUSES = new Set([
  "executed", "pending", "expired_unexecuted", "execution_mismatch",
  "orphan_execution_event", "out_of_band_required"
]);
const REPORT_STATUSES = new Set([
  "valid", "review_required", "anchor_missing", "anchor_invalid",
  "anchor_rollback_or_divergence"
]);

function isRecord(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function normalize(value, seen = new Set()) {
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new TypeError("evidence values must be finite JSON numbers");
    return Object.is(value, -0) ? 0 : value;
  }
  if (typeof value !== "object" || seen.has(value)) {
    throw new TypeError("evidence must contain acyclic JSON-compatible values");
  }
  if (!Array.isArray(value) && !isRecord(value)) throw new TypeError("evidence records must be plain objects");
  seen.add(value);
  const result = Array.isArray(value)
    ? value.map(item => normalize(item, seen))
    : Object.fromEntries(Object.keys(value).sort().map(key => {
        if (value[key] === undefined) throw new TypeError("evidence must not contain undefined");
        return [key, normalize(value[key], seen)];
      }));
  seen.delete(value);
  return result;
}

function canonicalJson(value) {
  return JSON.stringify(normalize(value));
}

function sha256(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function exactKeys(value, keys) {
  return isRecord(value) && Object.keys(value).sort().join("|") === [...keys].sort().join("|");
}

function validateReport(report) {
  if (!exactKeys(report, ["status", "anchor_status", "recovery", "trust", "finding_counts", "findings"]) || !REPORT_STATUSES.has(report.status) ||
      !["present", "anchor_missing", "anchor_invalid", "anchor_rollback_or_divergence"].includes(report.anchor_status) ||
      !exactKeys(report.recovery, ["sequence", "head_hash"]) || !exactKeys(report.trust, ["sequence", "head_hash"]) ||
      !Number.isSafeInteger(report.recovery.sequence) || report.recovery.sequence < 0 ||
      !Number.isSafeInteger(report.trust.sequence) || report.trust.sequence < 0 ||
      !/^[a-f0-9]{64}$/.test(report.recovery.head_hash) ||
      !/^[a-f0-9]{64}$/.test(report.trust.head_hash) ||
      !Array.isArray(report.findings) || !isRecord(report.finding_counts)) {
    throw new TypeError("audit report does not match the evidence report contract");
  }
  for (const finding of report.findings) {
    if (!isRecord(finding) || !FINDING_STATUSES.has(finding.status)) {
      throw new TypeError("audit report contains an unsupported finding");
    }
  }
  const counts = {};
  for (const finding of report.findings) counts[finding.status] = (counts[finding.status] ?? 0) + 1;
  if (canonicalJson(counts) !== canonicalJson(report.finding_counts)) {
    throw new TypeError("audit report finding counts do not match findings");
  }
  return normalize(report);
}

function bundleBody(bundle) {
  return {
    format: bundle.format,
    version: bundle.version,
    provenance: bundle.provenance,
    report: bundle.report
  };
}

function validateBundleShape(bundle) {
  if (!exactKeys(bundle, ["format", "version", "provenance", "report", "bundle_hash"]) ||
      bundle.format !== FORMAT || bundle.version !== VERSION ||
      !exactKeys(bundle.provenance, [
        "auditor_format", "auditor_version", "recovery_format", "trust_format",
        "recovery_sequence", "recovery_head_hash", "trust_sequence", "trust_head_hash",
        "generated_at", "time_source"
      ]) ||
      bundle.provenance.auditor_format !== AUDITOR_VERSION ||
      bundle.provenance.auditor_version !== "1.0.0" ||
      bundle.provenance.recovery_format !== RECOVERY_FORMAT ||
      bundle.provenance.trust_format !== TRUST_FORMAT ||
      !Number.isSafeInteger(bundle.provenance.recovery_sequence) || bundle.provenance.recovery_sequence < 0 ||
      !Number.isSafeInteger(bundle.provenance.trust_sequence) || bundle.provenance.trust_sequence < 0 ||
      !/^[a-f0-9]{64}$/.test(bundle.provenance.recovery_head_hash) ||
      !/^[a-f0-9]{64}$/.test(bundle.provenance.trust_head_hash) ||
      typeof bundle.provenance.generated_at !== "string" ||
      Number.isNaN(Date.parse(bundle.provenance.generated_at)) ||
      new Date(bundle.provenance.generated_at).toISOString() !== bundle.provenance.generated_at ||
      bundle.provenance.time_source !== "caller_supplied_untrusted_clock" ||
      typeof bundle.bundle_hash !== "string" || !/^[a-f0-9]{64}$/.test(bundle.bundle_hash)) {
    throw new TypeError("invalid SF-001 evidence bundle structure");
  }
  const report = validateReport(bundle.report);
  if (report.recovery.sequence !== bundle.provenance.recovery_sequence ||
      report.recovery.head_hash !== bundle.provenance.recovery_head_hash ||
      report.trust.sequence !== bundle.provenance.trust_sequence ||
      report.trust.head_hash !== bundle.provenance.trust_head_hash) {
    throw new Error("evidence provenance does not match embedded audit report");
  }
  return report;
}

/**
 * Creates portable, deterministic, checksum-protected audit evidence.
 * The checksum detects accidental/tampered content but is not a signature,
 * trusted timestamp, or proof that the source authorities were honest.
 */
export function createSf001EvidenceBundleService({ auditor, clock = () => new Date() }) {
  if (!auditor || typeof auditor.audit !== "function") {
    throw new TypeError("auditor must implement audit()");
  }

  async function createBundle() {
    const report = validateReport(await auditor.audit());
    if (report.status === "invalid") throw new Error("cannot export an invalid source audit");
    const generatedAt = clock();
    if (!(generatedAt instanceof Date) || Number.isNaN(generatedAt.getTime())) {
      throw new TypeError("clock must return a valid Date");
    }
    const body = {
      format: FORMAT,
      version: VERSION,
      provenance: {
        auditor_format: AUDITOR_VERSION,
        auditor_version: "1.0.0",
        recovery_format: RECOVERY_FORMAT,
        trust_format: TRUST_FORMAT,
        recovery_sequence: report.recovery.sequence,
        recovery_head_hash: report.recovery.head_hash,
        trust_sequence: report.trust.sequence,
        trust_head_hash: report.trust.head_hash,
        generated_at: generatedAt.toISOString(),
        time_source: "caller_supplied_untrusted_clock"
      },
      report
    };
    return Object.freeze({ ...body, bundle_hash: sha256(canonicalJson(body)) });
  }

  function verifyBundle(bundle) {
    validateBundleShape(bundle);
    const expected = sha256(canonicalJson(bundleBody(bundle)));
    if (expected !== bundle.bundle_hash) {
      return { status: "invalid", reason: "bundle_checksum_mismatch" };
    }
    return {
      status: "valid",
      format: FORMAT,
      bundle_hash: expected,
      recovery_sequence: bundle.provenance.recovery_sequence,
      trust_sequence: bundle.provenance.trust_sequence,
      finding_count: bundle.report.findings.length
    };
  }

  return Object.freeze({ createBundle, verifyBundle });
}

export const SF001_EVIDENCE_BUNDLE_FORMAT = FORMAT;
