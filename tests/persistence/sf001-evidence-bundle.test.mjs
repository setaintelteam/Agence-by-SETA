import test from "node:test";
import assert from "node:assert/strict";
import { createSf001EvidenceBundleService } from "../../src/persistence/sf001-evidence-bundle.mjs";

const ZERO = "0".repeat(64);
const NOW = new Date("2026-12-10T15:00:00.000Z");
function report(overrides = {}) {
  const findings = overrides.findings ?? [];
  const finding_counts = {};
  for (const item of findings) finding_counts[item.status] = (finding_counts[item.status] ?? 0) + 1;
  return {
    status: overrides.status ?? "valid",
    anchor_status: overrides.anchor_status ?? "present",
    recovery: { sequence: 3, head_hash: "1".repeat(64) },
    trust: { sequence: 4, head_hash: "2".repeat(64) },
    finding_counts,
    findings
  };
}
function service(auditReport = report(), clock = () => new Date(NOW)) {
  return createSf001EvidenceBundleService({ auditor: { audit: async () => structuredClone(auditReport) }, clock });
}

test("creates and verifies a portable evidence bundle", async () => {
  const s = service();
  const bundle = await s.createBundle();
  assert.equal(bundle.format, "SF-001-EVIDENCE-BUNDLE-001");
  assert.equal(bundle.provenance.recovery_sequence, 3);
  assert.equal(s.verifyBundle(bundle).status, "valid");
});

test("canonical export is deterministic for identical audit evidence and clock", async () => {
  const s = service();
  const first = await s.createBundle();
  const second = await s.createBundle();
  assert.deepEqual(first, second);
});

test("detects changed report content", async () => {
  const s = service();
  const bundle = await s.createBundle();
  bundle.report.status = "review_required";
  assert.deepEqual(s.verifyBundle(bundle), { status: "invalid", reason: "bundle_checksum_mismatch" });
});

test("rejects provenance that does not match the report", async () => {
  const s = service();
  const bundle = await s.createBundle();
  bundle.provenance.recovery_sequence += 1;
  assert.throws(() => s.verifyBundle(bundle), /provenance does not match/);
});

test("rejects additional top-level fields", async () => {
  const s = service();
  const bundle = await s.createBundle();
  bundle.extra = "not allowed";
  assert.throws(() => s.verifyBundle(bundle), /invalid SF-001 evidence bundle structure/);
});

test("refuses export when source audit is invalid", async () => {
  const s = service(report({ status: "invalid" }));
  await assert.rejects(() => s.createBundle(), /does not match the evidence report contract/);
});

test("preserves pending review findings in the evidence", async () => {
  const finding = { status: "pending", proposal_id: "synthetic-001", action: "suspend_signer" };
  const s = service(report({ status: "review_required", findings: [finding] }));
  const bundle = await s.createBundle();
  assert.equal(bundle.report.findings[0].status, "pending");
  assert.equal(s.verifyBundle(bundle).status, "valid");
});

test("rejects malformed findings and mismatched finding counts", async () => {
  const malformed = service(report({ findings: [{ status: "unknown" }] }));
  await assert.rejects(() => malformed.createBundle(), /unsupported finding/);
  const inconsistent = report();
  inconsistent.finding_counts.pending = 1;
  await assert.rejects(() => service(inconsistent).createBundle(), /finding counts do not match/);
});

test("labels generated time as caller-supplied and untrusted", async () => {
  const bundle = await service().createBundle();
  assert.equal(bundle.provenance.generated_at, NOW.toISOString());
  assert.equal(bundle.provenance.time_source, "caller_supplied_untrusted_clock");
});

test("rejects invalid caller clock", async () => {
  const s = service(report(), () => "not a date");
  await assert.rejects(() => s.createBundle(), /clock must return a valid Date/);
});
